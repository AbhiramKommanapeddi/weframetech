import path from 'path';
import { buildConfig } from 'payload/config';
import Tenants from './schema/Tenants.js';
import Users from './schema/Users.js';
import Events from './schema/Events.js';
import Bookings from './schema/Bookings.js';
import Notifications from './schema/Notifications.js';
import BookingLogs from './schema/BookingLogs.js';

export default buildConfig({
  serverURL: process.env.PAYLOAD_URL || 'http://localhost:5000',
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: 'WeFrameTech Booking'
    }
  },
  collections: [Tenants, Users, Events, Bookings, Notifications, BookingLogs],
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  cors: ['*'],
});
