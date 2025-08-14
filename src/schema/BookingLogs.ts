import { CollectionConfig } from 'payload/types';
import { sameTenantAccess } from '../utils/access.js';

const BookingLogs: CollectionConfig = {
  slug: 'booking-logs',
  admin: { useAsTitle: 'action' },
  access: {
    read: sameTenantAccess(),
    create: ({ req }) => !!req.user,
    update: ({ req }) => !!req.user,
    delete: ({ req }) => !!req.user
  },
  fields: [
    { name: 'booking', type: 'relationship', relationTo: 'bookings', required: true },
    { name: 'event', type: 'relationship', relationTo: 'events', required: true },
    { name: 'user', type: 'relationship', relationTo: 'users', required: true },
    {
      name: 'action',
      type: 'select',
      required: true,
      options: [
        'create_request',
        'auto_waitlist',
        'auto_confirm',
        'promote_from_waitlist',
        'cancel_confirmed'
      ]
    },
    { name: 'note', type: 'text' },
    { name: 'tenant', type: 'relationship', relationTo: 'tenants', required: true }
  ],
  timestamps: true
};

export default BookingLogs;
