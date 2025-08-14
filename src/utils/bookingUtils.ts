import payload from 'payload';

export type BookingStatus = 'confirmed' | 'waitlisted' | 'canceled';

export async function countByStatus(eventId: string, tenant: string) {
  const [confirmed, waitlisted, canceled] = await Promise.all(['confirmed','waitlisted','canceled'].map(async (s) => {
    const res = await payload.find({
      collection: 'bookings',
      where: { and: [{ event: { equals: eventId } }, { tenant: { equals: tenant } }, { status: { equals: s } }] },
      limit: 0
    });
    return res.totalDocs;
  }));
  return { confirmed, waitlisted, canceled };
}

export async function createLog(tenant: string, booking: string, event: string, user: string, action: string, note?: string) {
  await payload.create({
    collection: 'booking-logs',
    data: { tenant, booking, event, user, action, note: note || '' }
  });
}

export async function notify(tenant: string, user: string, booking: string, type: string, title: string, message: string) {
  await payload.create({
    collection: 'notifications',
    data: { tenant, user, booking, type, title, message, read: false }
  });
}
