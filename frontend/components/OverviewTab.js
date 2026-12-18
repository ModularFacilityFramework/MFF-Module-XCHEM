// The "Overview" tab inside Dashboard.js: the fragment-screening campaigns of
// the project whose tab is selected in core's ProjectTabs above. Placeholder list - there
// is no way to create a campaign yet. Only ever touches core through the
// coreApi prop (docs/MFF-Core_module-core-api.md).
import React, { useEffect, useState } from 'react';

const NO_CAMPAIGNS = [];

function OverviewTab({ coreApi, selection }) {
  const { api } = coreApi;
  // Nothing project-specific until ProjectTabs has loaded.
  const projectId = selection && selection.ready ? selection.projectId : null;
  const { useSortedRows } = coreApi;
  const { SortHeader, HelpTip } = coreApi.ui;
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
  if (!projectId) return <p className="mff-empty">No project to show campaigns for.</p>;
  if (!current) return <div className="mff-loading">Loading...</div>;
  if (result.error) return <div className="mff-error">{result.error}</div>;

  return (
    <div>
      <div className="mff-table-wrap">
        <table className="mff-table">
          <thead>
            <tr>
              <SortHeader table={table} column="title" label="Campaign">{tip('campaign', 'Campaign')}</SortHeader>
              <SortHeader table={table} column="status" label="Status">{tip('status', 'Status')}</SortHeader>
              <SortHeader table={table} column="created" label="Created">{tip('created', 'Created')}</SortHeader>
            </tr>
          </thead>
          <tbody>
            {table.rows.map(c => (
              <tr key={c.id}>
                <td>{c.title}</td>
                <td>{c.status}</td>
                <td>{coreApi.dates.formatDate(c.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.rows.length === 0 && <p className="mff-empty">No campaigns in this project yet.</p>}
    </div>
  );
}

export default OverviewTab;
