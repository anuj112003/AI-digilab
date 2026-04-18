import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../api';
import DemandModal from '../components/DemandModal';

const PRIORITY_COLOR = { High: 'var(--rose)', Medium: 'var(--amber)', Low: 'var(--teal)' };
const STAGE_COLOR = { RFP: 'var(--amber)', Project: 'var(--accent)' };
const STATUS_COLOR = { Open: 'var(--accent)', 'In Progress': 'var(--teal)', 'On Hold': 'var(--amber)', Closed: 'var(--text3)' };
const CHANNEL_COLOR = { Internal: 'var(--accent)', Partner: 'var(--teal)', CrowdSourcing: 'var(--amber)', Trainee: 'var(--violet)', AIClub: 'var(--rose)' };

const FILTERS_EMPTY = { business_unit: '', stage: '', priority: '', geography: '', fulfillment_channel: '', status: '' };

export default function PipelinePage() {
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(FILTERS_EMPTY);
  const [modal, setModal] = useState(null); // null | 'create' | demand object
  const [deleteId, setDeleteId] = useState(null);
  const [view, setView] = useState('table'); // table | kanban
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ key: 'created_at', dir: 'desc' });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getDemands(filters);
      setDemands(data);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (form) => {
    if (modal === 'create') {
      await api.createDemand(form);
    } else {
      await api.updateDemand(modal.id, form);
    }
    load();
  };

  const handleDelete = async (id) => {
    await api.deleteDemand(id);
    setDeleteId(null);
    load();
  };

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  const filtered = demands.filter(d => {
    if (!search) return true;
    const q = search.toLowerCase();
    return d.title?.toLowerCase().includes(q) || d.requestor_name?.toLowerCase().includes(q) || d.description?.toLowerCase().includes(q);
  });

  const sorted = [...filtered].sort((a, b) => {
    const va = a[sort.key] || '';
    const vb = b[sort.key] || '';
    return sort.dir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
  });

  const toggleSort = (key) => setSort(s => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));

  return (
    <div style={styles.page} className="fade-in">
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>Demand Pipeline</h1>
          <p style={styles.sub}>{filtered.length} demands · {demands.filter(d => d.stage === 'Project').length} projects · {demands.filter(d => d.stage === 'RFP').length} RFPs</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {/* View toggle */}
          <div style={styles.viewToggle}>
            {['table', 'kanban'].map(v => (
              <button key={v} onClick={() => setView(v)} style={{ ...styles.toggleBtn, ...(view === v ? styles.toggleActive : {}) }}>
                {v === 'table' ? '☰' : '⊞'} {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
          <button style={styles.addBtn} onClick={() => setModal('create')}>+ New Demand</button>
        </div>
      </div>

      {/* Filters */}
      <div style={styles.filterBar}>
        <input
          style={styles.search}
          placeholder="🔍  Search demands…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {[
          { key: 'business_unit', opts: ['', 'Retail', 'Manufacturing', 'TTH', 'HR', 'TAG', 'Other'], label: 'Unit' },
          { key: 'stage', opts: ['', 'RFP', 'Project'], label: 'Stage' },
          { key: 'priority', opts: ['', 'High', 'Medium', 'Low'], label: 'Priority' },
          { key: 'geography', opts: ['', 'Trivandrum', 'Bangalore', 'Mumbai', 'Chennai', 'Remote', 'Other'], label: 'Geo' },
          { key: 'fulfillment_channel', opts: ['', 'Internal', 'Partner', 'CrowdSourcing', 'Trainee', 'AIClub'], label: 'Channel' },
          { key: 'status', opts: ['', 'Open', 'In Progress', 'On Hold', 'Closed'], label: 'Status' },
        ].map(({ key, opts, label }) => (
          <select key={key} style={styles.filterSelect} value={filters[key]} onChange={e => setFilter(key, e.target.value)}>
            <option value="">{label}: All</option>
            {opts.filter(Boolean).map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        ))}
        {Object.values(filters).some(Boolean) && (
          <button style={styles.clearBtn} onClick={() => setFilters(FILTERS_EMPTY)}>✕ Clear</button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }} className="pulse">Loading pipeline…</div>
      ) : view === 'table' ? (
        <TableView demands={sorted} onEdit={setModal} onDelete={setDeleteId} toggleSort={toggleSort} sortState={sort} />
      ) : (
        <KanbanView demands={sorted} onEdit={setModal} onDelete={setDeleteId} />
      )}

      {/* Modals */}
      {modal && (
        <DemandModal
          demand={modal === 'create' ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
      {deleteId && (
        <ConfirmDelete onConfirm={() => handleDelete(deleteId)} onCancel={() => setDeleteId(null)} />
      )}
    </div>
  );
}

function TableView({ demands, onEdit, onDelete, toggleSort, sortState }) {
  const Col = ({ label, k }) => (
    <th style={styles.th} onClick={() => toggleSort(k)}>
      {label} {sortState.key === k ? (sortState.dir === 'asc' ? '▲' : '▼') : ''}
    </th>
  );

  return (
    <div style={styles.tableWrap}>
      <table style={styles.table}>
        <thead>
          <tr>
            <Col label="Title" k="title" />
            <Col label="Unit" k="business_unit" />
            <Col label="Stage" k="stage" />
            <Col label="Priority" k="priority" />
            <Col label="Requestor" k="requestor_name" />
            <Col label="Geo" k="geography" />
            <Col label="Channel" k="fulfillment_channel" />
            <Col label="Resources" k="resource_count" />
            <Col label="Start Date" k="start_date" />
            <Col label="Status" k="status" />
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {demands.length === 0 ? (
            <tr><td colSpan={11} style={{ textAlign: 'center', padding: 40, color: 'var(--text3)' }}>No demands found</td></tr>
          ) : demands.map(d => (
            <tr key={d.id} style={styles.tr}>
              <td style={{ ...styles.td, maxWidth: 220 }}>
                <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.description}</div>
              </td>
              <td style={styles.td}><Chip color="var(--accent)">{d.business_unit}</Chip></td>
              <td style={styles.td}><Chip color={STAGE_COLOR[d.stage]}>{d.stage}</Chip></td>
              <td style={styles.td}><Chip color={PRIORITY_COLOR[d.priority]}>{d.priority}</Chip></td>
              <td style={styles.td}>
                <div style={{ fontSize: 12, color: 'var(--text)' }}>{d.requestor_name}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{d.requestor_department}</div>
              </td>
              <td style={styles.td}><span style={{ fontSize: 12, color: 'var(--text2)' }}>{d.geography}</span></td>
              <td style={styles.td}><Chip color={CHANNEL_COLOR[d.fulfillment_channel] || 'var(--text2)'}>{d.fulfillment_channel}</Chip></td>
              <td style={styles.td}><span style={{ fontSize: 14, fontWeight: 700, color: 'var(--violet)' }}>{d.resource_count}</span></td>
              <td style={styles.td}><span style={{ fontSize: 12, color: 'var(--text2)' }}>{d.start_date}</span></td>
              <td style={styles.td}><Chip color={STATUS_COLOR[d.status]}>{d.status}</Chip></td>
              <td style={styles.td}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <ActionBtn onClick={() => onEdit(d)} color="var(--accent)">✎</ActionBtn>
                  <ActionBtn onClick={() => onDelete(d.id)} color="var(--rose)">✕</ActionBtn>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function KanbanView({ demands, onEdit, onDelete }) {
  const stages = ['RFP', 'Project'];
  const statuses = ['Open', 'In Progress', 'On Hold', 'Closed'];

  return (
    <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 8 }}>
      {statuses.map(status => {
        const cards = demands.filter(d => d.status === status);
        return (
          <div key={status} style={styles.kanbanCol}>
            <div style={styles.kanbanHeader}>
              <span style={{ color: STATUS_COLOR[status], fontWeight: 700, fontSize: 12 }}>{status}</span>
              <span style={styles.kanbanCount}>{cards.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {cards.map(d => (
                <div key={d.id} style={styles.kanbanCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Chip color={STAGE_COLOR[d.stage]}>{d.stage}</Chip>
                    <Chip color={PRIORITY_COLOR[d.priority]}>{d.priority}</Chip>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', marginBottom: 4, lineHeight: 1.3 }}>{d.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 10 }}>{d.business_unit} · {d.geography}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: 'var(--text2)' }}>👤 {d.requestor_name}</span>
                    <span style={{ fontSize: 11, color: 'var(--violet)', fontWeight: 700 }}>×{d.resource_count}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                    <ActionBtn onClick={() => onEdit(d)} color="var(--accent)">✎ Edit</ActionBtn>
                    <ActionBtn onClick={() => onDelete(d.id)} color="var(--rose)">✕</ActionBtn>
                  </div>
                </div>
              ))}
              {cards.length === 0 && <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text3)', fontSize: 12 }}>No demands</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Chip({ color, children }) {
  return (
    <span style={{
      display: 'inline-block', padding: '3px 8px',
      borderRadius: 20, fontSize: 11, fontWeight: 600,
      background: color + '22', color, border: `1px solid ${color}44`,
      whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

function ActionBtn({ onClick, color, children }) {
  return (
    <button onClick={onClick} style={{
      padding: '4px 10px', borderRadius: 6,
      background: color + '18', border: `1px solid ${color}44`,
      color, fontSize: 12, cursor: 'pointer',
    }}>{children}</button>
  );
}

function ConfirmDelete({ onConfirm, onCancel }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 16, padding: 32, maxWidth: 340, textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⚠️</div>
        <div style={{ fontFamily: 'var(--font-head)', fontSize: 17, fontWeight: 700, marginBottom: 8 }}>Delete Demand?</div>
        <div style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 24 }}>This action cannot be undone.</div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button style={{ padding: '9px 20px', borderRadius: 8, background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text2)', cursor: 'pointer' }} onClick={onCancel}>Cancel</button>
          <button style={{ padding: '9px 20px', borderRadius: 8, background: 'var(--rose)', border: 'none', color: '#fff', fontWeight: 600, cursor: 'pointer' }} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px', display: 'flex', flexDirection: 'column', gap: 20, overflowY: 'auto', height: '100%' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  h1: { fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 4 },
  sub: { fontSize: 13, color: 'var(--text3)' },
  viewToggle: { display: 'flex', background: 'var(--surface)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' },
  toggleBtn: { padding: '8px 14px', background: 'transparent', border: 'none', color: 'var(--text2)', fontSize: 12, cursor: 'pointer' },
  toggleActive: { background: 'var(--accent-glow)', color: 'var(--accent)' },
  addBtn: { padding: '9px 18px', borderRadius: 8, background: 'linear-gradient(135deg, var(--accent), #7eb3ff)', border: 'none', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' },
  filterBar: { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' },
  search: { flex: '0 0 220px', padding: '9px 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 13, outline: 'none' },
  filterSelect: { padding: '8px 12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text2)', fontSize: 12, cursor: 'pointer', outline: 'none' },
  clearBtn: { padding: '8px 12px', background: 'var(--rose-glow)', border: '1px solid var(--rose)', borderRadius: 8, color: 'var(--rose)', fontSize: 12, cursor: 'pointer' },
  tableWrap: { overflowX: 'auto', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: 900 },
  th: { padding: '13px 16px', textAlign: 'left', fontSize: 11, color: 'var(--text3)', fontWeight: 700, letterSpacing: 0.8, textTransform: 'uppercase', borderBottom: '1px solid var(--border)', background: 'var(--bg2)', cursor: 'pointer', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid var(--border)', transition: 'background 0.15s' },
  td: { padding: '13px 16px', verticalAlign: 'middle' },
  kanbanCol: { minWidth: 260, flex: '0 0 260px', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: '16px', maxHeight: 'calc(100vh - 260px)', overflowY: 'auto' },
  kanbanHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid var(--border)' },
  kanbanCount: { background: 'var(--bg3)', borderRadius: 20, padding: '2px 8px', fontSize: 11, color: 'var(--text2)', fontWeight: 700 },
  kanbanCard: { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px' },
};