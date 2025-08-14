import { CollectionConfig } from 'payload/types';

const Tenants: CollectionConfig = {
  slug: 'tenants',
  admin: { useAsTitle: 'name' },
  fields: [
    { name: 'name', type: 'text', required: true },
  ],
  timestamps: true
};

export default Tenants;
