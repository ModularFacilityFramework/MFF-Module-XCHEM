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
// Add a new tab here for every real page/section this module grows. Who gets a
// page is core's decision: it is declared in module.manifest.json "pages", its
// routes take coreApi.requirePage, and today's one page (overview) is also the
// registration's pageKey (../index.js). With a second page, filter TABS with
// coreApi.useModuleAccess and let the registration accept either.
import React from 'react';
import OverviewTab from './OverviewTab';
import { usePageState } from '../usePageState';
import { helpUi } from '../help';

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

const noticeStyle = { marginBottom: '16px' };
const helpStyle = { marginLeft: 'auto', alignSelf: 'center', paddingRight: '8px' };

function Dashboard({ coreApi }) {
  // Selected tab survives leaving the page and reloads, per user. A saved tab
  // that no longer exists falls back to the first one below (currentTab), no
  // error.
  const [activeTab, setActiveTab] = usePageState(coreApi, 'xchem.dashboard.tab', null, v => v === null || typeof v === 'string');

  const currentTab = TABS.find(t => t.key === activeTab) || TABS[0];
  const ActiveComponent = currentTab.component;
  const { HelpIcon } = helpUi(coreApi);

  const renderPage = selection => (
    <div>
      <div style={tabBarStyle}>
        {TABS.map(tab => (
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
