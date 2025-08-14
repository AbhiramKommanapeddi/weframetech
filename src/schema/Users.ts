import { CollectionConfig } from 'payload/types';
import { sameTenantAccess, onlyAdmins } from '../utils/access.js';

const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 7200,
    verify: false
  },
  admin: { useAsTitle: 'name' },
  access: {
    read: sameTenantAccess(),
    create: onlyAdmins,
    update: sameTenantAccess(),
    delete: onlyAdmins
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true, unique: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'attendee',
      options: [
        { label: 'Attendee', value: 'attendee' },
        { label: 'Organizer', value: 'organizer' },
        { label: 'Admin', value: 'admin' },
      ]
    },
    { name: 'tenant', type: 'relationship', relationTo: 'tenants', required: true }
  ]
};

export default Users;
