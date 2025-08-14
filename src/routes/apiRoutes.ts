import { Router } from 'express';
import payload from 'payload';
import { countByStatus, createLog, notify } from '../utils/bookingUtils.js';

const router = Router();

// Middleware to ensure auth
router.use(async (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  next();
});

router.post('/book-event', async (req, res) => {
  try {
    const user = req.user as any;
    const { eventId } = req.body;
    if (!eventId) return res.status(400).json({ error: 'eventId is required' });

    // Get event and tenant check
    const event = await payload.findByID({ collection: 'events', id: eventId });
    if (!event || String(event.tenant) !== String(user.tenant)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Prevent duplicate booking by same user for the same event if not canceled
    const existing = await payload.find({
      collection: 'bookings',
      where: { and: [
        { event: { equals: eventId } },
        { user: { equals: user.id } },
        { status: { not_equals: 'canceled' } }
      ]}
    });
    if (existing.totalDocs > 0) {
      return res.status(400).json({ error: 'Already booked or waitlisted' });
    }

    // Count current confirmed
    const counts = await countByStatus(eventId, String(user.tenant));
    const willConfirm = counts.confirmed < event.capacity;

    const booking = await payload.create({
      collection: 'bookings',
      data: {
        event: eventId,
        user: user.id,
        status: willConfirm ? 'confirmed' : 'waitlisted',
        tenant: user.tenant
      }
    });

    await createLog(String(user.tenant), booking.id, eventId, user.id, 'create_request', 'User requested booking');

    if (willConfirm) {
      await createLog(String(user.tenant), booking.id, eventId, user.id, 'auto_confirm', 'Seat available, auto-confirmed');
      await notify(String(user.tenant), user.id, booking.id, 'booking_confirmed', 'Booking Confirmed',
        `Your booking for ${event.title} is confirmed.`);
    } else {
      await createLog(String(user.tenant), booking.id, eventId, user.id, 'auto_waitlist', 'Event full, put on waitlist');
      await notify(String(user.tenant), user.id, booking.id, 'waitlisted', 'Added to Waitlist',
        `The event ${event.title} is full. You are on the waitlist.`);
    }

    res.json({ booking });
  } catch (e:any) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/cancel-booking', async (req, res) => {
  try {
    const user = req.user as any;
    const { bookingId } = req.body;
    if (!bookingId) return res.status(400).json({ error: 'bookingId is required' });

    const booking: any = await payload.findByID({ collection: 'bookings', id: bookingId });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    // Attendees can cancel only their own booking; organizers/admin can cancel within tenant
    const sameTenant = String(booking.tenant) === String(user.tenant);
    const owns = String(booking.user) === String(user.id);
    if (!sameTenant) return res.status(403).json({ error: 'Forbidden' });
    if (user.role === 'attendee' && !owns) return res.status(403).json({ error: 'Cannot cancel others bookings' });

    // If already canceled
    if (booking.status === 'canceled') return res.json({ booking });

    const eventId = String(booking.event);

    // Cancel
    const canceled = await payload.update({
      collection: 'bookings',
      id: bookingId,
      data: { status: 'canceled' }
    });

    await createLog(String(user.tenant), bookingId, eventId, booking.user, 'cancel_confirmed', 'Booking canceled');
    await notify(String(user.tenant), booking.user, bookingId, 'booking_canceled', 'Booking Canceled',
      'Your booking was canceled.');

    // Promote oldest waitlisted
    const waitlisted = await payload.find({
      collection: 'bookings',
      where: { and: [
        { event: { equals: eventId } },
        { tenant: { equals: String(user.tenant) } },
        { status: { equals: 'waitlisted' } }
      ]},
      sort: 'createdAt',
      limit: 1
    });

    if (waitlisted.totalDocs > 0) {
      const toPromote = waitlisted.docs[0] as any;
      const promoted = await payload.update({
        collection: 'bookings',
        id: toPromote.id,
        data: { status: 'confirmed' }
      });
      await createLog(String(user.tenant), promoted.id, eventId, promoted.user, 'promote_from_waitlist', 'Seat freed; promoted');
      await notify(String(user.tenant), promoted.user, promoted.id, 'waitlist_promoted', 'You are in!',
        'A seat opened up. Your waitlist booking is now confirmed.');
    }

    res.json({ booking: canceled });
  } catch (e:any) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/my-bookings', async (req, res) => {
  try {
    const user = req.user as any;
    const bookings = await payload.find({
      collection: 'bookings',
      where: { and: [
        { tenant: { equals: user.tenant } },
        { user: { equals: user.id } }
      ]},
      depth: 1
    });
    res.json(bookings.docs);
  } catch (e:any) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/my-notifications', async (req, res) => {
  try {
    const user = req.user as any;
    const notifs = await payload.find({
      collection: 'notifications',
      where: { and: [
        { tenant: { equals: user.tenant } },
        { user: { equals: user.id } },
        { read: { equals: false } }
      ]},
      sort: '-createdAt'
    });
    res.json(notifs.docs);
  } catch (e:any) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/notifications/:id/read', async (req, res) => {
  try {
    const user = req.user as any;
    const id = req.params.id;
    const notif: any = await payload.findByID({ collection: 'notifications', id });
    if (!notif) return res.status(404).json({ error: 'Not found' });
    if (String(notif.user) !== String(user.id)) return res.status(403).json({ error: 'Forbidden' });

    const updated = await payload.update({
      collection: 'notifications',
      id,
      data: { read: true }
    });
    res.json(updated);
  } catch (e:any) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/dashboard', async (req, res) => {
  try {
    const user = req.user as any;
    if (user.role === 'attendee') return res.status(403).json({ error: 'Organizers/Admin only' });

    const events = await payload.find({
      collection: 'events',
      where: {
        and: [
          { tenant: { equals: user.tenant } },
          { date: { greater_than_equal: new Date().toISOString() } }
        ]
      },
      limit: 100,
      sort: 'date'
    });

    const enriched = await Promise.all(events.docs.map(async (ev: any) => {
      const counts = await payload.find({
        collection: 'bookings',
        where: { and: [
          { tenant: { equals: user.tenant } },
          { event: { equals: ev.id } }
        ]},
        limit: 0
      });
      // We will recount grouped by status quickly:
      const list = await payload.find({
        collection: 'bookings',
        where: { and: [
          { tenant: { equals: user.tenant } },
          { event: { equals: ev.id } }
        ]},
        limit: 500
      });
      const summary = { confirmed: 0, waitlisted: 0, canceled: 0 };
      (list.docs as any[]).forEach(b => summary[b.status] = (summary as any)[b.status] + 1);
      const percentageFilled = ev.capacity ? Math.round((summary.confirmed / ev.capacity) * 100) : 0;
      return {
        id: ev.id,
        title: ev.title,
        date: ev.date,
        capacity: ev.capacity,
        ...summary,
        percentageFilled
      };
    }));

    // Summary analytics
    const totalEvents = enriched.length;
    const totals = enriched.reduce((acc, e) => {
      acc.confirmed += e.confirmed;
      acc.waitlisted += e.waitlisted;
      acc.canceled += e.canceled;
      return acc;
    }, { confirmed: 0, waitlisted: 0, canceled: 0 });

    const logs = await payload.find({
      collection: 'booking-logs',
      where: { tenant: { equals: user.tenant } },
      sort: '-createdAt',
      limit: 5,
      depth: 2
    });

    res.json({
      events: enriched,
      summary: { totalEvents, ...totals },
      recentActivity: logs.docs
    });
  } catch (e:any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
