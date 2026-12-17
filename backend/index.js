// Module entry point. mff-core's auto-loader (App_backend/src/core/services/moduleLoader.js)
// requires this file and calls register(coreApi) once at startup - see docs/MFF-Core_module-core-api.md
// for the full coreApi contract. This file is the ONLY place this module talks to core.
const express = require('express');
const manifest = require('../module.manifest.json');
const createPool = require('./config/database');
const buildCampaignRouter = require('./routes/campaignRoutes');
const dailyReport = require('./dailyReport');

module.exports = function register(coreApi) {
  const moduleApi = { ...coreApi, pool: createPool(coreApi.getModuleConfig()) };
  const router = express.Router();
  router.use(buildCampaignRouter(moduleApi));
  // Core's daily report (an older core has none). A fault here must not stop
  // the module.
  try {
    if (coreApi.registerDailyReport) coreApi.registerDailyReport(dailyReport(moduleApi.pool), { area: 'data' });
  } catch (err) {
    console.error('[xchem] daily report not registered:', err);
  }
  return {
    router,
    moduleId: manifest.id,
    label: manifest.label,
    version: manifest.version
  };
};
