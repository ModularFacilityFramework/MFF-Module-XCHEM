// This module's top-level content - the component actually passed to
// registerDashboardTab/registerMenuPage in frontend/index.js. Renders inside
// core's own Dashboard content wrapper (registerDashboardTab case) or inside
// the persistent shell (registerMenuPage case) - either way core already
// applies the outer page padding/background, so this component starts
// directly with its own sub-tab bar, no full-page wrapper of its own. See
// docs/MFF-Core_module-ui-guide.md (sub-tab bar pattern) for where these style values
// come from - they're not invented, they match core's own Setup tab
// (Preferences/File Upload) exactly, so this stays visually native.
//
// Add a new tab here for every real page/section this module grows -
// OverviewTab is this template's one example tab, PageAccessTab is a
// genuinely reusable pattern (gate this module's own tabs by role), not
// template filler - keep it as new tabs get added.
import React, { useEffect, useState } from 'react';
import OverviewTab from './OverviewTab';
import PageAccessTab from './PageAccessTab';
import { usePageState } from '../usePageState';
import { helpUi } from '../help';

// 'page-access' is deliberately not in here - who sees it is decided by
// canManageUsers, not something the access list itself can grant/revoke. Who
// may change it is the server's rule, asked for in PageAccessTab.js.
const TABS = [
  { key: 'overview', label: 'Overview', component: OverviewTab }
];

// Colours are core's theme variables (core >= 0.1.275), never hex. Core gives
// the page its own 8 px padding, so this module adds none around its content.
const tabBarStyle = {
  display: 'flex',
  borderBottom: '1px solid var(--line)',
  marginBottom: '8px',
  backgroundColor: 'var(--surface-alt)'
};

function tabStyle(isActive) {
  return {
    padding: '6px 16px',
    cursor: 'pointer',
    backgroundColor: isActive ? 'var(--surface)' : 'transparent',
    borderBottom: isActive ? '2px solid var(--brand)' : '2px solid transparent',
    color: isActive ? 'var(--brand)' : 'var(--ink)',
    fontWeight: isActive ? 600 : 'normal',
    fontSize: '13px'
  };
}

const loadingStyle = { textAlign: 'center', padding: '20px' };
const noticeStyle = { marginBottom: '16px' };
const helpStyle = { marginLeft: 'auto', alignSelf: 'center', paddingRight: '8px' };

function Dashboard({ coreApi }) {
  const { api, useAuth, useRoles } = coreApi;
  const { userData } = useAuth();
  const { canManageUsers, roles: userRoles } = useRoles(userData);

  // PageAccessTab.js writes this same config - staff always see every tab
  // (same as elsewhere in this module), everyone else only sees a tab once
  // one of their roles has been explicitly granted it there.
  const [access, setAccess] = useState(null);
  // Selected tab survives leaving the page and reloads, per user. A saved tab
  // that no longer exists or isn't visible to this user falls back to the
  // first visible one below (currentTab), no error.
  const [activeTab, setActiveTab] = usePageState(coreApi, 'xchem.dashboard.tab', null, v => v === null || typeof v === 'string');

  useEffect(() => {
    api.get('/xchem/page-access')
      .then(res => setAccess(res.data.access))
      .catch(() => setAccess({}));
  }, [api]);

  if (access === null) return <div style={loadingStyle}>Loading...</div>;

  const visibleTabs = TABS.filter(
    tab => canManageUsers || (access[tab.key] || []).some(role => userRoles.includes(role))
  );
  if (canManageUsers) visibleTabs.push({ key: 'page-access', label: 'Page Access', component: PageAccessTab });

  const currentTab = visibleTabs.find(t => t.key === activeTab) || visibleTabs[0];
  if (!currentTab) return <div style={loadingStyle}>You don't have access to any tab in this module.</div>;
  const ActiveComponent = currentTab.component;
  const { HelpIcon } = helpUi(coreApi);

  const renderPage = selection => (
    <div>
      <div style={tabBarStyle}>
        {visibleTabs.map(tab => (
          <div
            key={tab.key}
            style={tabStyle(tab.key === currentTab.key)}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </div>
        ))}
        {/* Help for the tab on show: its page is named after the tab key. */}
        <span style={helpStyle}>
          <HelpIcon module="xchem" page={currentTab.key} label={currentTab.label} />
        </span>
      </div>
      <ActiveComponent coreApi={coreApi} selection={selection} />
    </div>
  );

  // Core's project tab layer sits at the top of the module (one tab per project,
  // it chooses and remembers the project itself); the module's own tabs are
  // rendered inside it for the selected project. When XCHEM gets forms that
  // create things, wrap them in coreApi.ui.ProjectTask and only create when
  // selection.canCreate - and check the same on the server.
  const ProjectTabs = coreApi.ui && coreApi.ui.ProjectTabs;
  if (!ProjectTabs) {
    return (
      <div>
        <div style={noticeStyle}>Projects need MFF-core 0.1.227 or later.</div>
        {renderPage(null)}
      </div>
    );
  }
  return (
    <ProjectTabs rememberAs="xchem.dashboard" moduleId="xchem">
      {renderPage}
    </ProjectTabs>
  );
}

export default Dashboard;
