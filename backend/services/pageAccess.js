// Who may use which of this module's tabs - the one place that decides it. The
// routes behind a tab enforce it with requireTab(), and the screen shows the
// tabs this answers, so the two cannot disagree. (Not core's requirePage: this
// module's tabs are granted on its own Page Access tab, by role.)
const fail = require('../errors');

// Staff see every tab: the roles core's useRoles calls canManageUsers.
const STAFF_ROLES = ['developer', 'administrator', 'facility_manager', 'facility_staff'];
const TAB_KEYS = ['overview'];

// access: { pageKey: [role, ...] }, as stored in xchem_page_access.
function tabsFor(user, access) {
  const roles = (user && user.roles) || [];
  if (roles.some(role => STAFF_ROLES.includes(role))) return TAB_KEYS.slice();
  return TAB_KEYS.filter(key => (access[key] || []).some(role => roles.includes(role)));
}

// Middleware, after authenticateToken. Fails closed.
function requireTab(coreApi, pageKey) {
  return async (req, res, next) => {
    let conn;
    let allowed;
    try {
      conn = await coreApi.pool.getConnection();
      const rows = await conn.query('SELECT role FROM xchem_page_access WHERE page_key = ?', [pageKey]);
      allowed = tabsFor(req.user, { [pageKey]: rows.map(row => row.role) }).includes(pageKey);
    } catch (err) {
      return fail(res, 'Failed to check page access', err);
    } finally {
      if (conn) conn.release();
    }
    if (!allowed) return res.status(403).json({ error: 'You do not have access to this page' });
    return next();
  };
}

module.exports = { STAFF_ROLES, TAB_KEYS, tabsFor, requireTab };
