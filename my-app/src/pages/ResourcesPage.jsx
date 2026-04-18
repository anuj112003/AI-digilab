import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function ResourcesPage() {
  const [summary, setSummary] = useState(null);
  const [demands, setDemands] = useState([]);

  useEffect(() => {
    Promise.all([api.getSummary(), api.getDemands()]).then(([s, d]) => {
      setSummary(s);
      setDemands(d);
    });
  }, []);

  if (!summary) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }} className="pulse">Loading resources…</div>;

  const teamSize = 50;
  const engaged = 30;
  const available = teamSize - engaged;
  const totalDemanded = summary.total_resources_demanded;
  const gap = Math.max(0, totalDemanded - engaged);

  const channels = [
    { name: 'Internal Team', icon: '👥', capacity: teamSize, used: engaged, color: 'var(--accent)', desc: 'Core AI Digital Lab team — 50 members, 60% AI-engaged' },
    { name: 'Partners / 3rd Party', icon: '🤝', capacity: 25, used: summary.by_channel['Partner'] || 0, color: 'var(--teal)', desc: 'External collaborators and technology partners' },
    { name: 'Crowd Sourcing', icon: '🌐', capacity: 100, used: summary.by_channel['CrowdSourcing'] || 0, color: 'var(--amber)', desc: 'Flexible crowd-sourced talent pool' },
    { name: 'Trainees', icon: '🎓', capacity: 40, used: summary.by_channel['Trainee'] || 0, color: 'var(--violet)', desc: 'AI trainees from current batch programs' },
    { name: 'AI Club', icon: '⭐', capacity: 15000, used: Math.round(15000 * 0.05), color: 'var(--rose)', desc: '15,000-member AI community — 5% deployable pool' },
  ];

  // High priority open demands
  const urgent = demands.filter(d => d.priority === 'High' && d.status === 'Open');

  return (
    <div style={styles.page} className="fade-in">
      <div>
        <h1 style={styles.h1}>Resource Management</h1>
        <p style={styles.sub}>Lab capacity, fulfillment channels & demand-supply view</p>
      </div>

      {/* Supply-Demand overview */}
      <div style={styles.sdRow}>
        <div style={styles.sdCard}>
          <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>TOTAL RESOURCES DEMANDED</div>
          <div style={{ fontFamily: 'var(--font-head)', fontSize: 48, fontWeight: 800, color: 'var(--rose)', lineHeight: 1 }}>{totalDemanded}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>FTEs across all open demands</div>
        </div>
        <div style={styles.sdCard}>
          <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>INTERNAL CAPACITY</div>
          <div style={{ fontFamily: 'var(--font-head)', fontSize: 48, fontWeight: 800, color: 'var(--teal)', lineHeight: 1 }}>{engaged}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>Team members on AI engagements</div>
        </div>
        <div style={styles.sdCard}>
          <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>RESOURCE GAP</div>
          <div style={{ fontFamily: 'var(--font-head)', fontSize: 48, fontWeight: 800, color: gap > 0 ? 'var(--amber)' : 'var(--green)', lineHeight: 1 }}>{gap}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{gap > 0 ? 'Additional resources needed' : 'Demand covered internally'}</div>
        </div>
        <div style={styles.sdCard}>
          <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>AVAILABLE INTERNALLY</div>
          <div style={{ fontFamily: 'var(--font-head)', fontSize: 48, fontWeight: 800, color: 'var(--accent)', lineHeight: 1 }}>{available}</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>Bench / partially allocated</div>
        </div>
      </div>

      {/* Channels */}
      <div>
        <div style={styles.sectionTitle}>Fulfillment Channels</div>
        <div style={styles.channelsGrid}>
          {channels.map(ch => {
            const pct = Math.min(100, Math.round((ch.used / ch.capacity) * 100));
            return (
              <div key={ch.name} style={styles.channelCard}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>{ch.icon}</div>
                <div style={{ fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{ch.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 14, lineHeight: 1.5 }}>{ch.desc}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>Utilization</span>
                  <span style={{ fontSize: 11, color: ch.color, fontWeight: 700 }}>{pct}%</span>
                </div>
                <div style={{ height: 8, background: 'var(--bg3)', borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: ch.color, borderRadius: 4, boxShadow: `0 0 8px ${ch.color}60` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>Assigned</span>
                  <span style={{ fontSize: 13, color: ch.color, fontWeight: 800, fontFamily: 'var(--font-head)' }}>
                    {ch.used.toLocaleString()} / {ch.capacity.toLocaleString()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Urgent demands */}
      {urgent.length > 0 && (
        <div>
          <div style={styles.sectionTitle}>⚠️ High Priority Open Demands</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {urgent.map(d => (
              <div key={d.id} style={styles.urgentCard}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: 14 }}>{d.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{d.business_unit} · {d.requestor_name} · Starts {d.start_date}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--rose)', fontFamily: 'var(--font-head)' }}>{d.resource_count}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>FTEs needed</div>
                </div>
                <div style={{ fontSize: 11, padding: '4px 10px', background: 'var(--amber-glow)', border: '1px solid var(--amber)', borderRadius: 20, color: 'var(--amber)', fontWeight: 700, whiteSpace: 'nowrap', alignSelf: 'center' }}>
                  {d.fulfillment_channel}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { padding: '32px', display: 'flex', flexDirection: 'column', gap: 28, overflowY: 'auto', height: '100%' },
  h1: { fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 4 },
  sub: { fontSize: 13, color: 'var(--text3)' },
  sectionTitle: { fontFamily: 'var(--font-head)', fontSize: 14, fontWeight: 700, color: 'var(--text2)', marginBottom: 14 },
  sdRow: { display: 'flex', gap: 16, flexWrap: 'wrap' },
  sdCard: { flex: '1 1 180px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 },
  channelsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 },
  channelCard: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 },
  urgentCard: { display: 'flex', alignItems: 'center', gap: 16, background: 'var(--surface)', border: '1px solid rgba(255,107,138,0.3)', borderRadius: 12, padding: '16px 20px' },
};