import dotenv from 'dotenv';
import payload from 'payload';
dotenv.config();

async function run() {
  await payload.init({
    secret: process.env.PAYLOAD_SECRET || 'devsecret',
    mongoURL: process.env.MONGODB_URI || 'mongodb://localhost:27017/weframetech',
    local: true
  });

  // Create Tenants
  const tenantA = await payload.create({ collection: 'tenants', data: { name: 'Tenant A' } });
  const tenantB = await payload.create({ collection: 'tenants', data: { name: 'Tenant B' } });

  // Admins
  const adminA = await payload.create({
    collection: 'users',
    data: { name: 'Admin A', email: 'adminA@example.com', password: 'password', role: 'admin', tenant: tenantA.id }
  });
  const adminB = await payload.create({
    collection: 'users',
    data: { name: 'Admin B', email: 'adminB@example.com', password: 'password', role: 'admin', tenant: tenantB.id }
  });

  // Organizers
  const orgA = await payload.create({
    collection: 'users',
    data: { name: 'Organizer A', email: 'organizerA@tenantA.com', password: 'password', role: 'organizer', tenant: tenantA.id }
  });
  const orgB = await payload.create({
    collection: 'users',
    data: { name: 'Organizer B', email: 'organizerB@tenantB.com', password: 'password', role: 'organizer', tenant: tenantB.id }
  });

  // Attendees (3 each)
  const attendeesA = await Promise.all([1,2,3].map(i => payload.create({
    collection: 'users',
    data: {
      name: `AttendeeA${i}`,
      email: `attendeeA${i}@tenantA.com`,
      password: 'password',
      role: 'attendee',
      tenant: tenantA.id
    }
  })));

  const attendeesB = await Promise.all([1,2,3].map(i => payload.create({
    collection: 'users',
    data: {
      name: `AttendeeB${i}`,
      email: `attendeeB${i}@tenantB.com`,
      password: 'password',
      role: 'attendee',
      tenant: tenantB.id
    }
  })));

  // Events (2 each, different capacities)
  const now = new Date();
  const plus1 = new Date(now.getTime() + 86400000).toISOString();
  const plus2 = new Date(now.getTime() + 2*86400000).toISOString();

  const evA1 = await payload.create({ collection: 'events', data: {
    title: 'Tenant A Event 1',
    description: [{ children: [{ text: 'Desc' }] }],
    date: plus1,
    capacity: 2,
    organizer: orgA.id,
    tenant: tenantA.id
  }});
  const evA2 = await payload.create({ collection: 'events', data: {
    title: 'Tenant A Event 2',
    description: [{ children: [{ text: 'Desc' }] }],
    date: plus2,
    capacity: 3,
    organizer: orgA.id,
    tenant: tenantA.id
  }});

  const evB1 = await payload.create({ collection: 'events', data: {
    title: 'Tenant B Event 1',
    description: [{ children: [{ text: 'Desc' }] }],
    date: plus1,
    capacity: 1,
    organizer: orgB.id,
    tenant: tenantB.id
  }});
  const evB2 = await payload.create({ collection: 'events', data: {
    title: 'Tenant B Event 2',
    description: [{ children: [{ text: 'Desc' }] }],
    date: plus2,
    capacity: 2,
    organizer: orgB.id,
    tenant: tenantB.id
  }});

  console.log('Seed complete.');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
