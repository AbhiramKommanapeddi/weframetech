import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function Notifications() {
  const [notifs, setNotifs] = useState<any[]>([]);

  const load = async () => {
    const r = await api.get('/api/my-notifications');
    setNotifs(r.data);
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id:string) => {
    await api.post(`/api/notifications/${id}/read`);
    await load();
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>My Notifications</h2>
      <ul>
        {notifs.map(n => (
          <li key={n.id}>
            <strong>{n.title}</strong> — {n.message}
            <button onClick={() => markRead(n.id)} style={{ marginLeft: 8 }}>Mark read</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
