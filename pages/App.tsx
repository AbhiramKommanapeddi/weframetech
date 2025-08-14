import { Link } from 'react-router-dom';

export default function App() {
  return (
    <div style={{ padding: 24 }}>
      <h1>WeFrameTech Event Booking (Demo Frontend)</h1>
      <p>Use this minimal UI to exercise the backend APIs.</p>
      <ul>
        <li><Link to="/login">Login</Link></li>
        <li><Link to="/dashboard">Organizer Dashboard</Link></li>
        <li><Link to="/my-bookings">My Bookings</Link></li>
        <li><Link to="/notifications">My Notifications</Link></li>
      </ul>
    </div>
  );
}
