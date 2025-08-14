import { useState } from 'react';
import { api } from '../lib/api';

export default function Login() {
  const [email, setEmail] = useState('organizerA@tenantA.com');
  const [password, setPassword] = useState('password');
  const [status, setStatus] = useState<string>('');

  const submit = async (e:any) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/login', { email, password });
      setStatus('Logged in');
    } catch (e:any) {
      setStatus(e?.response?.data?.message || 'Login error');
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Login (Payload auth)</h2>
      <form onSubmit={submit}>
        <div>
          <label>Email</label><br/>
          <input value={email} onChange={e=>setEmail(e.target.value)} />
        </div>
        <div>
          <label>Password</label><br/>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <button type="submit">Login</button>
      </form>
      <p>{status}</p>
      <p>Demo users:</p>
      <ul>
        <li>Admin A: adminA@example.com / password</li>
        <li>Organizer A: organizerA@tenantA.com / password</li>
        <li>Attendee A1: attendeeA1@tenantA.com / password</li>
      </ul>
    </div>
  );
}
