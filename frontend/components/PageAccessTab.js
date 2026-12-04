import React, { useEffect, useState } from 'react';
import { usePageState } from '../usePageState';
import { helpUi } from '../help';

// Colours are core's theme variables (core >= 0.1.275), never hex.
const wrapperStyle = { border: '1px solid var(--line)', borderRadius: '4px', overflow: 'auto' };
const tableStyle = { width: '100%', borderCollapse: 'collapse' };
const theadStyle = { backgroundColor: 'var(--surface-alt)' };
const thStyle = { padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--line)', fontSize: '13px', color: 'var(--ink)' };
const tdStyle = { padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--line)', fontSize: '13px', color: 'var(--ink)' };
const loadingStyle = { textAlign: 'center', padding: '20px' };
const errorStyle = { textAlign: 'center', padding: '20px', color: 'var(--danger)', border: '1px solid var(--danger)', borderRadius: '4px', margin: '10px 0' };
const hintStyle = { fontSize: '12px', color: 'var(--ink-muted)', backgroundColor: 'var(--surface-alt)', border: '1px solid var(--status-warn)', borderRadius: '4px', padding: '8px 12px', display: 'inline-block', marginBottom: '12px' };
const saveButtonStyle = { padding: '5px 10px', color: 'var(--on-chrome)', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', backgroundColor: 'var(--brand)', marginTop: '12px' };
const savedChipStyle = { display: 'inline-block', padding: '2px 6px', margin: '0 0 0 10px', borderRadius: '3px', fontSize: '11px', color: 'var(--on-chrome)', backgroundColor: 'var(--status-ok)' };

// Fallbacks for a core older than the shared sortable-table helpers (v0.1.223):
// the table renders unsorted with plain headers instead of crashing.
const useUnsortedRows = rows => ({ rows });
function PlainHeader({ table, column, label, ...thProps }) {
  return <th {...thProps} />;
}

function PageAccessTab({ coreApi }) {
  const { api } = coreApi;
  // Which one is used is fixed for the whole session, so hook order is stable.
  const useSortedRows = coreApi.useSortedRows || useUnsortedRows;
  const SortHeader = (coreApi.ui && coreApi.ui.SortHeader) || PlainHeader;
  const { HelpTip } = helpUi(coreApi);
  // A column heading with its tip from tips.md ("## page-access").
  const tip = (key, text) => <HelpTip module="xchem" tab="page-access" tipKey={key} anchor="what-to-do">{text}</HelpTip>;
  // Asked of the server, so Save is only offered to those it will accept.
  // null = not answered yet.
  const [canSave, setCanSave] = useState(null);
  const [pages, setPages] = useState([]);
  const [roles, setRoles] = useState([]);
  const [savedAccess, setSavedAccess] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  // Unsaved role-grid edits are a form draft: kept across leaving the tab and
  // reloads (per user) until saved, so a half-done edit isn't lost. null = no draft.
  const [draft, setDraft, resetDraft] = usePageState(coreApi, 'xchem.pageAccess.draft', null, v => v === null || (typeof v === 'object' && !Array.isArray(v)));
  // A read-only user sees what is in force, never an old unsaved edit.
  const access = canSave && draft ? draft : savedAccess;

  useEffect(() => {
    api.get('/xchem/page-access/can-save').then(() => setCanSave(true)).catch(() => setCanSave(false));
  }, [api]);

  useEffect(() => {
    api.get('/xchem/page-access')
      .then(res => {
        setPages(res.data.pages);
        setRoles(res.data.roles);
        // A draft is shown over this; the server ignores unknown roles/pages
        // on save, so a stale draft can't cause an error.
        setSavedAccess(res.data.access);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [api]);

  // Core's shared natural sorting; the chosen column/direction is saved per user.
  // Must stay above the early returns (it is a hook). Role columns sort on
  // whether the page is granted to that role; a saved role column that no longer
  // exists falls back to the default order.
  const columns = { page: page => page.label };
  for (const role of roles) {
    columns[`role:${role}`] = { value: page => ((access[page.key] || []).includes(role) ? 1 : 0), type: 'number' };
  }
  const table = useSortedRows(pages, columns, { rememberAs: 'xchem.pageAccess.table', defaultSort: null });

  function toggleRole(pageKey, role) {
    if (!canSave) return;
    setSaved(false);
    const current = access[pageKey] || [];
    const nextRoles = current.includes(role) ? current.filter(r => r !== role) : [...current, role];
    setDraft({ ...access, [pageKey]: nextRoles });
  }

  function handleSave() {
    setSaving(true);
    setError('');
    api.put('/xchem/page-access', { access })
      .then(() => { setSavedAccess(access); setSaved(true); resetDraft(); })
      .catch(err => setError(err.message))
      .finally(() => setSaving(false));
  }

  if (loading || canSave === null) return <div style={loadingStyle}>Loading...</div>;
  if (error) return <div style={errorStyle}>{error}</div>;

  return (
    <div>
      {!canSave && <p style={hintStyle}>Read-only - you cannot change page access.</p>}
      <div style={wrapperStyle}>
        <table style={tableStyle}>
          <thead style={theadStyle}>
            <tr>
              <SortHeader table={table} column="page" label="Page" style={thStyle}>{tip('page', 'Page')}</SortHeader>
              {roles.map(role => <SortHeader key={role} table={table} column={`role:${role}`} label={role} style={thStyle}>{tip('role', role)}</SortHeader>)}
            </tr>
          </thead>
          <tbody>
            {table.rows.map(page => (
              <tr key={page.key}>
                <td style={tdStyle}>{page.label}</td>
                {roles.map(role => (
                  <td key={role} style={tdStyle}>
                    <input type="checkbox" checked={(access[page.key] || []).includes(role)} disabled={!canSave || saving} onChange={() => toggleRole(page.key, role)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {canSave && (
        <div>
          <button style={saveButtonStyle} onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          {saved && <span style={savedChipStyle}>Saved</span>}
        </div>
      )}
    </div>
  );
}
export default PageAccessTab;
