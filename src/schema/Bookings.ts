import { CollectionConfig } from 'payload/types';
import { sameTenantAccess } from '../utils/access.js';

const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: { useAsTitle: 'status' },
  access: {
    read: sameTenantAccess(),
    create: ({ req }) => !!req.user,
    update: ({ req }) => !!req.user,
    delete: ({ req }) => !!req.user
  },
  fields: [
    { name: 'event', type: 'relationship', relationTo: 'events', required: true },
    { name: 'user', type: 'relationship', relationTo: 'users', required: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      options: ['confirmed','waitlisted','canceled']
    },
    { name: 'tenant', type: 'relationship', relationTo: 'tenants', required: true }
  ],
  timestamps: true
};

export default Bookings;
