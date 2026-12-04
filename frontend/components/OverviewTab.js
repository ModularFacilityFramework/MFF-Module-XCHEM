// The "Overview" tab inside Dashboard.js: the fragment-screening campaigns of
// the project whose tab is selected in core's ProjectTabs above. Placeholder list - there
// is no way to create a campaign yet. Only ever touches core through the
// coreApi prop (docs/MFF-Core_module-core-api.md).
import React, { useEffect, useState } from 'react';
import styles from '../styles/OverviewTab.module.css';
import { formatDate } from '../formatDate';
import { helpUi } from '../help';

const tableStyle = { width: '100%', borderCollapse: 'collapse' };
// Core's theme variables (core >= 0.1.275), no hex colours.
const thStyle = { padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--line)', fontSize: '13px', backgroundColor: 'var(--surface-alt)', color: 'var(--ink)' };
const tdStyle = { padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--line)', fontSize: '13px', color: 'var(--ink)' };

// Fallbacks for a core older than the shared sortable-table helpers (v0.1.223).
const useUnsortedRows = rows => ({ rows });
function PlainHeader({ table, column, label, ...thProps }) {
  return <th {...thProps} />;
}

const NO_CAMPAIGNS = [];

function OverviewTab({ coreApi, selection }) {
  const { api } = coreApi;
  // Nothing project-specific until ProjectTabs has loaded.
  const projectId = selection && selection.ready ? selection.projectId : null;
  // Which one is used is fixed for the whole session, so hook order is stable.
  const useSortedRows = coreApi.useSortedRows || useUnsortedRows;
  const SortHeader = (coreApi.ui && coreApi.ui.SortHeader) || PlainHeader;
  const { HelpTip } = helpUi(coreApi);
  // A column heading with its tip from tips.md ("## overview").
  const tip = (key, text) => <HelpTip module="xchem" tab="overview" tipKey={key} anchor="campaign-list">{text}</HelpTip>;
  // The answer is kept together with the project it belongs to, so one
  // project's campaigns are never shown under another.
  const [result, setResult] = useState({ projectId: null, rows: NO_CAMPAIGNS, error: '' });

  useEffect(() => {
    if (!projectId) return undefined;
    let cancelled = false;
    api.get('/xchem/campaigns', { params: { project_id: projectId } })
      .then(res => { if (!cancelled) setResult({ projectId, rows: res.data, error: '' }); })
      .catch(err => { if (!cancelled) setResult({ projectId, rows: NO_CAMPAIGNS, error: err.response?.data?.error || err.message }); });
    return () => { cancelled = true; };
  }, [api, projectId]);

  const current = Boolean(projectId) && result.projectId === projectId;
  const table = useSortedRows(current ? result.rows : NO_CAMPAIGNS, {
    title: c => c.title,
    status: c => c.status,
    created: { value: c => c.created_at, type: 'date' }
  }, { rememberAs: 'xchem.campaigns.table', defaultSort: null });

  if (!selection || !selection.ready) return null; // ProjectTabs shows loading / error itself
  if (!projectId) return <p className={styles.empty}>No project to show campaigns for.</p>;
  if (!current) return <div className={styles.loading}>Loading...</div>;
  if (result.error) return <div className={styles.error}>{result.error}</div>;

  return (
    <div className={styles.container}>
      <table style={tableStyle}>
        <thead>
          <tr>
            <SortHeader table={table} column="title" label="Campaign" style={thStyle}>{tip('campaign', 'Campaign')}</SortHeader>
            <SortHeader table={table} column="status" label="Status" style={thStyle}>{tip('status', 'Status')}</SortHeader>
            <SortHeader table={table} column="created" label="Created" style={thStyle}>{tip('created', 'Created')}</SortHeader>
          </tr>
        </thead>
        <tbody>
          {table.rows.map(c => (
            <tr key={c.id}>
              <td style={tdStyle}>{c.title}</td>
              <td style={tdStyle}>{c.status}</td>
              <td style={tdStyle}>{formatDate(coreApi, c.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {table.rows.length === 0 && <p className={styles.empty}>No campaigns in this project yet.</p>}
    </div>
  );
}

export default OverviewTab;
