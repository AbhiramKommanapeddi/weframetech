import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function MyBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    api.get('/api/my-bookings').then(r => setBookings(r.data)).catch(() => {});
    api.get('/api/events?limit=100').then(r => setEvents(r.data?.docs || [])).catch(() => {});
  }, []);

  const book = async (eventId:string) => {
    try {
      const r = await api.post('/api/book-event', { eventId });
      setStatus('Booked or waitlisted');
      const updated = await api.get('/api/my-bookings');
      setBookings(updated.data);
    } catch (e:any) {
      setStatus(e?.response?.data?.error || 'Error booking');
    }
  };

  const cancelBooking = async (bookingId:string) => {
    try {
      await api.post('/api/cancel-booking', { bookingId });
      const updated = await api.get('/api/my-bookings');
      setBookings(updated.data);
      setStatus('Canceled (and maybe promoted someone)');
    } catch (e:any) {
      setStatus(e?.response?.data?.error || 'Error canceling');
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>My Bookings</h2>
      <p>{status}</p>
      <h3>Book an event</h3>
      <ul>
        {events.map(ev => (
          <li key={ev.id}>
            {ev.title} — {new Date(ev.date).toLocaleString()} — capacity {ev.capacity}
            <button onClick={() => book(ev.id)} style={{ marginLeft: 8 }}>Book</button>
          </li>
        ))}
      </ul>
      <h3>Your bookings</h3>
      <ul>
        {bookings.map(b => (
          <li key={b.id}>
            {b.event?.title || b.event} — <strong>{b.status}</strong>
            {b.status !== 'canceled' && (
              <button onClick={() => cancelBooking(b.id)} style={{ marginLeft: 8 }}>Cancel</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
