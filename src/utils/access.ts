import type { Access, Where } from 'payload/types';

export const isLoggedIn: Access = ({ req }) => !!req.user;

export const sameTenantAccess = (ownershipOnly=false): Access => ({ req }) => {
  if (!req.user) return false;
  const tenantId = req.user.tenant;
  const where: Where = { and: [{ tenant: { equals: tenantId } }] };
  if (ownershipOnly) {
    // constrain to records created by the user (for bookings/notifications my-* routes)
    return { and: [{ tenant: { equals: tenantId } }, { user: { equals: req.user.id } }] };
  }
  return where;
};

export const onlyAdminOrOrganizer: Access = ({ req }) => {
  if (!req.user) return false;
  const role = req.user.role;
  if (role === 'admin' || role === 'organizer') {
    return { tenant: { equals: req.user.tenant } };
  }
  return false;
};

export const onlyAdmins: Access = ({ req }) => {
  if (!req.user) return false;
  return req.user.role === 'admin' ? { tenant: { equals: req.user.tenant } } : false;
};
