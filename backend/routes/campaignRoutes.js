// Fragment-screening campaigns, always read within one project. Two checks, both
// needed: access to the Overview tab (this module's Page Access), and membership
// of the project, decided by core (coreApi.projects.access, fails closed).
// Every route behind the Overview tab takes both.
// See docs/MFF-Core_module-core-api.md, "Projects".
const express = require('express');
const fail = require('../errors');
const { requireTab } = require('../services/pageAccess');

module.exports = function buildRouter(coreApi) {
  const router = express.Router();
  const overview = requireTab(coreApi, 'overview');

  // GET /api/xchem/campaigns?project_id=N - campaigns of a project the user can read
  router.get('/campaigns', coreApi.authenticateToken, overview, async (req, res) => {
    const raw = String(req.query.project_id || '');
    if (!/^[1-9]\d{0,17}$/.test(raw)) return res.status(400).json({ error: 'project_id is required' });
    const projectId = Number(raw);

    let conn;
    try {
      if (!coreApi.projects || !(await coreApi.projects.available())) {
        return res.status(503).json({ error: 'Projects are not available (is the Science module installed?)' });
      }
      const access = await coreApi.projects.access(req.user, projectId);
      // 404, not 403: a project the user cannot read must not be revealed.
      if (!access || access.can_read !== true) return res.status(404).json({ error: 'Project not found' });

      conn = await coreApi.pool.getConnection();
      const rows = await conn.query(
        'SELECT id, project_id, title, status, created_at FROM xchem_campaigns WHERE project_id = ? ORDER BY created_at DESC, id DESC',
        [projectId]
      );
      res.json(rows);
    } catch (err) {
      fail(res, 'Failed to fetch campaigns', err);
    } finally {
      if (conn) conn.release();
    }
  });

  return router;
};
