import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function ReportsPage() {
  const [summary, setSummary] = useState(null);
  const [demands, setDemands] = useState([]);

  useEffect(() => {
    Promise.all([api.getSummary(), api.getDemands()]).then(([s, d]) => {
      setSummary(s);
      setDemands(d);
    });
  }, []);

  if (!summary) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }} className="pulse">Loading reports…</div>;

  const now = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const upcoming = demands.filter(d => d.start_date && new Date(d.start_date) > new Date()).slice(0, 5);
  const inprogress = demands.filter(d => d.status === 'In Progress');

  return (
    <div style={styles.page} className="fade-in">
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>Management Report</h1>
          <p style={styles.sub}>AI Digital Lab · Demand Pipeline Summary · {now}</p>
        </div>
        <button style={styles.printBtn} onClick={() => window.print()}>🖨️ Print / Export</button>
      </div>

      {/* Executive Summary */}
      <div style={styles.execCard}>
        <div style={styles.execTitle}>Executive Summary</div>
        <p style={styles.execText}>
          The AI Digital Lab (Trivandrum) currently manages a pipeline of{' '}
          <strong style={{ color: 'var(--accent)' }}>{summary.total_demands} active AI demands</strong> across{' '}
          {Object.keys(summary.by_business_unit).length} business units.{' '}
          Of these, <strong style={{ color: 'var(--teal)' }}>{summary.project_count} are confirmed projects</strong> and{' '}
          <strong style={{ color: 'var(--amber)' }}>{summary.rfp_count} are at RFP/pre-sales stage</strong>.
          Total resource demand stands at <strong style={{ color: 'var(--violet)' }}>{summary.total_resources_demanded} FTEs</strong>,
          with <strong style={{ color: 'var(--rose)' }}>{summary.high_priority_count} high-priority demands</strong> requiring immediate attention.
          The lab leverages 4 fulfillment channels including the 15,000-member AI Club community.
        </p>
      </div>

      {/* KPI Grid */}
      <div style={styles.kpiGrid}>
        {[
          { label: 'Total Demands', value: summary.total_demands, color: 'var(--accent)' },
          { label: 'At Project Stage', value: summary.project_count, color: 'var(--teal)' },
          { label: 'At RFP Stage', value: summary.rfp_count, color: 'var(--amber)' },
          { label: 'Total FTEs Demanded', value: summary.total_resources_demanded, color: 'var(--violet)' },
          { label: 'High Priority', value: summary.high_priority_count, color: 'var(--rose)' },
          { label: 'Lab Team Size', value: summary.team_size, color: 'var(--green)' },
        ].map(k => (
          <div key={k.label} style={styles.kpiItem}>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: 36, fontWeight: 800, color: k.color }}>{k.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Two-col */}
      <div style={styles.twoCol}>
        {/* By Unit table */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Demands by Business Unit</div>
          <table style={styles.table}>
            <thead><tr>
              <th style={styles.th}>Business Unit</th>
              <th style={styles.th}>Demands</th>
              <th style={styles.th}>Share</th>
            </tr></thead>
            <tbody>
              {Object.entries(summary.by_business_unit).map(([unit, count]) => (
                <tr key={unit} style={styles.tr}>
                  <td style={styles.td}>{unit}</td>
                  <td style={{ ...styles.td, fontWeight: 700, color: 'var(--accent)' }}>{count}</td>
                  <td style={styles.td}>{Math.round((count / summary.total_demands) * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* By Channel table */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>Fulfillment Channel Distribution</div>
          <table style={styles.table}>
            <thead><tr>
              <th style={styles.th}>Channel</th>
              <th style={styles.th}>Demands</th>
              <th style={styles.th}>Share</th>
            </tr></thead>
            <tbody>
              {Object.entries(summary.by_channel).map(([ch, count]) => (
                <tr key={ch} style={styles.tr}>
                  <td style={styles.td}>{ch}</td>
                  <td style={{ ...styles.td, fontWeight: 700, color: 'var(--teal)' }}>{count}</td>
                  <td style={styles.td}>{Math.round((count / summary.total_demands) * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upcoming start dates */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>Upcoming Demand Start Dates</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {upcoming.length === 0 && <div style={{ color: 'var(--text3)', padding: '16px 0', fontSize: 13 }}>No upcoming demands</div>}
          {upcoming.map((d, i) => (
            <div key={d.id} style={{ ...styles.timelineRow, borderTop: i === 0 ? 'none' : '1px solid var(--border)' }}>
              <div style={styles.dateTag}>{d.start_date}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)' }}>{d.title}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{d.business_unit} · {d.requestor_name}</div>
              </div>
              <span style={styles.resBadge}>{d.resource_count} FTE</span>
              <span style={styles.chanBadge}>{d.fulfillment_channel}</span>
            </div>
          ))}
        </div>
      </div>

      {/* In Progress */}
      <div style={styles.card}>
        <div style={styles.cardTitle}>In Progress Demands ({inprogress.length})</div>
        <table style={styles.table}>
          <thead><tr>
            <th style={styles.th}>Title</th>
            <th style={styles.th}>Unit</th>
            <th style={styles.th}>Requestor</th>
            <th style={styles.th}>Stage</th>
            <th style={styles.th}>Resources</th>
            <th style={styles.th}>Channel</th>
          </tr></thead>
          <tbody>
            {inprogress.map(d => (
              <tr key={d.id} style={styles.tr}>
                <td style={styles.td}><span style={{ fontWeight: 600, color: 'var(--text)' }}>{d.title}</span></td>
                <td style={styles.td}>{d.business_unit}</td>
                <td style={styles.td}>{d.requestor_name}</td>
                <td style={styles.td}>{d.stage}</td>
                <td style={{ ...styles.td, color: 'var(--violet)', fontWeight: 700 }}>{d.resource_count}</td>
                <td style={styles.td}>{d.fulfillment_channel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '32px', display: 'flex', flexDirection: 'column', gap: 24, overflowY: 'auto', height: '100%' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  h1: { fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 4 },
  sub: { fontSize: 13, color: 'var(--text3)' },
  printBtn: { padding: '9px 18px', borderRadius: 8, background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text2)', fontSize: 13, cursor: 'pointer' },
  execCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 },
  execTitle: { fontFamily: 'var(--font-head)', fontSize: 15, fontWeight: 700, color: 'var(--text)', marginBottom: 12 },
  execText: { fontSize: 14, color: 'var(--text2)', lineHeight: 1.8 },
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 16 },
  kpiItem: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 },
  twoCol: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 },
  cardTitle: { fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700, color: 'var(--text2)', marginBottom: 14 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '10px 0', textAlign: 'left', fontSize: 11, color: 'var(--text3)', fontWeight: 700, letterSpacing: 0.5, borderBottom: '1px solid var(--border)' },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '11px 0', fontSize: 13, color: 'var(--text2)' },
  timelineRow: { display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0' },
  dateTag: { fontSize: 11, color: 'var(--accent)', fontWeight: 700, background: 'var(--accent-glow)', padding: '4px 10px', borderRadius: 20, whiteSpace: 'nowrap' },
  resBadge: { fontSize: 11, color: 'var(--violet)', fontWeight: 700, background: 'var(--violet-glow)', padding: '3px 8px', borderRadius: 20 },
  chanBadge: { fontSize: 11, color: 'var(--teal)', fontWeight: 600, background: 'var(--teal-glow)', padding: '3px 8px', borderRadius: 20 },
};