// Which roles can use which of this module's tabs - staff always have every tab
// regardless of what's configured here; this only ever adds access for other
// roles. The rule itself is in ../services/pageAccess.js. Everything this module needs from core comes through
// coreApi - see docs/MFF-Core_module-core-api.md for the full contract.
const express = require('express');
const fail = require('../errors');
const { tabsFor } = require('../services/pageAccess');

const KNOWN_PAGES = [
  { key: 'overview', label: 'Overview' }
];

module.exports = function buildRouter(coreApi) {
  const router = express.Router();

  router.get('/page-access', coreApi.authenticateToken, async (req, res) => {
    let conn;
    try {
      conn = await coreApi.pool.getConnection();
      const roles = await coreApi.listRoles();
      const rows = await conn.query('SELECT page_key, role FROM xchem_page_access');
      const access = {};
      for (const page of KNOWN_PAGES) access[page.key] = [];
      for (const row of rows) {
        if (!access[row.page_key]) access[row.page_key] = [];
        access[row.page_key].push(row.role);
      }
      // mine: the tabs the caller may use; the screen shows exactly these.
      res.json({ pages: KNOWN_PAGES, roles, access, mine: tabsFor(req.user, access) });
    } catch (err) {
      fail(res, 'Failed to fetch page access', err);
    } finally {
      if (conn) conn.release();
    }
  });

  // Who may change page access: one rule, shared by the save and by the
  // question the tab asks before offering it.
  const mayEdit = coreApi.checkRole(['developer', 'administrator']);

  router.get('/page-access/can-save', coreApi.authenticateToken, mayEdit, (req, res) => res.json({ canSave: true }));

  router.put('/page-access', coreApi.authenticateToken, mayEdit, async (req, res) => {
    const { access } = req.body || {};
    if (!access || typeof access !== 'object') return res.status(400).json({ error: 'access object is required' });

    let conn;
    try {
      conn = await coreApi.pool.getConnection();
      const validRoles = await coreApi.listRoles();
      await conn.beginTransaction();
      await conn.query('DELETE FROM xchem_page_access');
      for (const page of KNOWN_PAGES) {
        const requestedRoles = Array.isArray(access[page.key]) ? access[page.key] : [];
        for (const role of new Set(requestedRoles)) {
          if (!validRoles.includes(role)) continue;
          await conn.query('INSERT INTO xchem_page_access (page_key, role) VALUES (?, ?)', [page.key, role]);
        }
      }
      await conn.commit();
      res.json({ success: true });
    } catch (err) {
      // A rollback that fails too (connection lost) must not hide the first error.
      if (conn) await conn.rollback().catch(() => {});
      fail(res, 'Failed to update page access', err);
    } finally {
      if (conn) conn.release();
    }
  });

  return router;
};
