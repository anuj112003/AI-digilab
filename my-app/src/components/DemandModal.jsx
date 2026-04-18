import React, { useState, useEffect } from 'react';

const BUS_UNITS = ['Retail', 'Manufacturing', 'TTH', 'HR', 'TAG', 'Other'];
const STAGES = ['RFP', 'Project'];
const PRIORITIES = ['High', 'Medium', 'Low'];
const CHANNELS = ['Internal', 'Partner', 'CrowdSourcing', 'Trainee', 'AIClub'];
const GEOS = ['Trivandrum', 'Bangalore', 'Mumbai', 'Chennai', 'Remote', 'Other'];
const STATUSES = ['Open', 'In Progress', 'On Hold', 'Closed'];
const SKILL_OPTIONS = ['ML', 'NLP', 'Computer Vision', 'Data Engineering', 'LLM', 'Python', 'Analytics', 'Edge AI', 'IoT', 'Optimization', 'Dashboard', 'Other'];

const EMPTY = {
  title: '', description: '', requestor_name: '', requestor_department: '',
  geography: 'Trivandrum', business_unit: 'Retail', stage: 'RFP', priority: 'Medium',
  skill_sets: [], resource_count: 1, start_date: '', end_date: '',
  fulfillment_channel: 'Internal', status: 'Open',
};

export default function DemandModal({ demand, onSave, onClose }) {
  const [form, setForm] = useState(demand ? { ...demand } : { ...EMPTY });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleSkill = (s) => {
    set('skill_sets', form.skill_sets.includes(s)
      ? form.skill_sets.filter(x => x !== s)
      : [...form.skill_sets, s]);
  };

  const handleSubmit = async () => {
    if (!form.title || !form.requestor_name || !form.start_date) {
      setError('Title, Requestor Name, and Start Date are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onSave(form);
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <div style={styles.headerTitle}>{demand ? 'Edit Demand' : 'New Demand'}</div>
            <div style={styles.headerSub}>AI Digital Lab · Demand Management</div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.body}>
          {/* Row 1 */}
          <div style={styles.row}>
            <Field label="Requirement Title *">
              <input style={styles.input} value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. AI-Powered Demand Forecasting" />
            </Field>
          </div>

          <div style={styles.row}>
            <Field label="Short Description">
              <textarea style={{ ...styles.input, height: 72, resize: 'vertical' }} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Briefly describe the requirement..." />
            </Field>
          </div>

          {/* Row 2 */}
          <div style={styles.grid2}>
            <Field label="Requestor Name *">
              <input style={styles.input} value={form.requestor_name} onChange={e => set('requestor_name', e.target.value)} placeholder="Full name" />
            </Field>
            <Field label="Requestor Department">
              <input style={styles.input} value={form.requestor_department} onChange={e => set('requestor_department', e.target.value)} placeholder="e.g. Supply Chain" />
            </Field>
          </div>

          {/* Row 3 */}
          <div style={styles.grid3}>
            <Field label="Business Unit">
              <Select value={form.business_unit} onChange={v => set('business_unit', v)} options={BUS_UNITS} />
            </Field>
            <Field label="Stage">
              <Select value={form.stage} onChange={v => set('stage', v)} options={STAGES} />
            </Field>
            <Field label="Priority">
              <Select value={form.priority} onChange={v => set('priority', v)} options={PRIORITIES} />
            </Field>
          </div>

          {/* Row 4 */}
          <div style={styles.grid3}>
            <Field label="Geography">
              <Select value={form.geography} onChange={v => set('geography', v)} options={GEOS} />
            </Field>
            <Field label="Fulfillment Channel">
              <Select value={form.fulfillment_channel} onChange={v => set('fulfillment_channel', v)} options={CHANNELS} />
            </Field>
            <Field label="Status">
              <Select value={form.status} onChange={v => set('status', v)} options={STATUSES} />
            </Field>
          </div>

          {/* Row 5 */}
          <div style={styles.grid3}>
            <Field label="Resources Required">
              <input style={styles.input} type="number" min={1} value={form.resource_count} onChange={e => set('resource_count', parseInt(e.target.value) || 1)} />
            </Field>
            <Field label="Start Date *">
              <input style={styles.input} type="date" value={form.start_date} onChange={e => set('start_date', e.target.value)} />
            </Field>
            <Field label="End Date">
              <input style={styles.input} type="date" value={form.end_date || ''} onChange={e => set('end_date', e.target.value)} />
            </Field>
          </div>

          {/* Skills */}
          <Field label="Skill Sets Required">
            <div style={styles.skillGrid}>
              {SKILL_OPTIONS.map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSkill(s)}
                  style={{
                    ...styles.skillChip,
                    ...(form.skill_sets.includes(s) ? styles.skillActive : {}),
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </Field>

          {error && <div style={styles.error}>{error}</div>}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <button style={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={styles.saveBtn} onClick={handleSubmit} disabled={loading}>
            {loading ? 'Saving…' : demand ? 'Update Demand' : 'Create Demand'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>{label}</label>
      {children}
    </div>
  );
}

function Select({ value, onChange, options }) {
  return (
    <select style={inputStyle} value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

const inputStyle = {
  background: 'var(--bg3)',
  border: '1px solid var(--border)',
  borderRadius: 8,
  padding: '9px 12px',
  color: 'var(--text)',
  fontSize: 13,
  outline: 'none',
  width: '100%',
};

const styles = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.7)',
    backdropFilter: 'blur(4px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: 24,
  },
  modal: {
    background: 'var(--bg2)',
    border: '1px solid var(--border)',
    borderRadius: 20,
    width: '100%', maxWidth: 760,
    maxHeight: '90vh',
    display: 'flex', flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '24px 28px 20px',
    borderBottom: '1px solid var(--border)',
  },
  headerTitle: { fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 18, color: 'var(--text)' },
  headerSub: { fontSize: 11, color: 'var(--text3)', marginTop: 2 },
  closeBtn: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 8, color: 'var(--text2)', fontSize: 14,
    width: 32, height: 32, cursor: 'pointer',
  },
  body: { padding: '24px 28px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 },
  row: {},
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  grid3: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 },
  input: inputStyle,
  skillGrid: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  skillChip: {
    padding: '5px 12px', borderRadius: 20,
    border: '1px solid var(--border)', background: 'var(--bg3)',
    color: 'var(--text2)', fontSize: 12, cursor: 'pointer',
    transition: 'all 0.15s',
  },
  skillActive: {
    background: 'var(--accent-glow)', borderColor: 'var(--accent)',
    color: 'var(--accent2)',
  },
  error: { padding: '10px 14px', background: 'var(--rose-glow)', border: '1px solid var(--rose)', borderRadius: 8, color: 'var(--rose)', fontSize: 13 },
  footer: {
    display: 'flex', justifyContent: 'flex-end', gap: 12,
    padding: '16px 28px',
    borderTop: '1px solid var(--border)',
  },
  cancelBtn: {
    padding: '10px 20px', borderRadius: 8,
    background: 'var(--surface)', border: '1px solid var(--border)',
    color: 'var(--text2)', fontSize: 13, cursor: 'pointer',
  },
  saveBtn: {
    padding: '10px 24px', borderRadius: 8,
    background: 'linear-gradient(135deg, var(--accent), #7eb3ff)',
    border: 'none', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer',
  },
};