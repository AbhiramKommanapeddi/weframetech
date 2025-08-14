import { useEffect, useState } from 'react';
import { api } from '../lib/api';

type EventSummary = {
  id: string; title: string; date: string; capacity: number;
  confirmed: number; waitlisted: number; canceled: number; percentageFilled: number
};

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    api.get('/api/dashboard').then(r => setData(r.data)).catch(e => setError('Error. Login as organizer/admin.'));
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h2>Organizer Dashboard</h2>
      {error && <p style={{color:'red'}}>{error}</p>}
      {data && (
        <div>
          <h3>Summary</h3>
          <pre>{JSON.stringify(data.summary, null, 2)}</pre>
          <h3>Upcoming Events</h3>
          {data.events.map((e: EventSummary) => (
            <div key={e.id} style={{ border: '1px solid #ddd', padding: 12, marginBottom: 8 }}>
              <div><strong>{e.title}</strong> — {new Date(e.date).toLocaleString()}</div>
              <div>Capacity: {e.capacity}</div>
              <div>Confirmed: {e.confirmed}, Waitlisted: {e.waitlisted}, Canceled: {e.canceled}</div>
              <div>Filled: {e.percentageFilled}%</div>
            </div>
          ))}
          <h3>Recent Activity</h3>
          <pre>{JSON.stringify(data.recentActivity, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
