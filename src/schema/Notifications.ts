import { CollectionConfig } from 'payload/types';
import { sameTenantAccess } from '../utils/access.js';

const Notifications: CollectionConfig = {
  slug: 'notifications',
  admin: { useAsTitle: 'title' },
  access: {
    read: sameTenantAccess(),
    create: ({ req }) => !!req.user, // created by hooks/endpoints
    update: ({ req }) => !!req.user, // mark as read
    delete: ({ req }) => !!req.user
  },
  fields: [
    { name: 'user', type: 'relationship', relationTo: 'users', required: true },
    { name: 'booking', type: 'relationship', relationTo: 'bookings', required: true },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        'booking_confirmed',
        'waitlisted',
        'waitlist_promoted',
        'booking_canceled'
      ]
    },
    { name: 'title', type: 'text', required: true },
    { name: 'message', type: 'textarea', required: true },
    { name: 'read', type: 'checkbox', defaultValue: false },
    { name: 'tenant', type: 'relationship', relationTo: 'tenants', required: true }
  ],
  timestamps: true
};

export default Notifications;
