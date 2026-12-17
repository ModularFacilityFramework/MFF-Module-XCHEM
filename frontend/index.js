// Module entry point. mff-core's auto-loader (App_frontend/src/core/moduleLoader.js)
// finds this file and calls register(coreApi) once at app startup - see
// docs/MFF-Core_module-core-api.md for the full coreApi contract. This file is the ONLY place
// this module's frontend talks to core.
//
// The dashboard tab and the left-menu entry are one and the same page: same
// label, same component, same page access. Keep it that way - core shows them
// as one. The menu page also gives the module its own path, /xchem.
//
// The menu entry is listed under MX's (underModule, core >= 0.1.239). The module
// does not require MX: without it, or without access to it, XCHEM keeps an
// ordinary menu entry and its dashboard tab.
import Dashboard from './components/Dashboard';
import manifest from '../module.manifest.json';

export function register(coreApi) {
  const Page = () => <Dashboard coreApi={coreApi} />;
  const page = {
    key: manifest.id,
    label: manifest.label,
    icon: 'XC', // shown in the left menu; an older core ignores it
    pageKey: 'overview', // core hides it from anyone not granted the page
    component: Page
  };

  coreApi.registerDashboardTab(manifest.id, { ...page });
  coreApi.registerMenuPage(manifest.id, { ...page, path: `/${manifest.id}`, underModule: 'mx' });
}
