import { CollectionConfig } from 'payload/types';
import { onlyAdminOrOrganizer, sameTenantAccess } from '../utils/access.js';

const Events: CollectionConfig = {
  slug: 'events',
  admin: { useAsTitle: 'title' },
  access: {
    read: sameTenantAccess(),
    create: onlyAdminOrOrganizer,
    update: onlyAdminOrOrganizer,
    delete: onlyAdminOrOrganizer
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'richText' },
    { name: 'date', type: 'date', required: true },
    { name: 'capacity', type: 'number', required: true, min: 1 },
    { name: 'organizer', type: 'relationship', relationTo: 'users', required: true },
    { name: 'tenant', type: 'relationship', relationTo: 'tenants', required: true }
  ]
};

export default Events;
