import React, { useEffect, useState } from 'react';
import { api } from '../api';

const UNIT_COLORS = ['#4f8cff','#00d4b4','#ffb347','#a78bfa','#ff6b8a','#34d399'];
const CHANNEL_COLORS = ['#4f8cff','#00d4b4','#ffb347','#a78bfa','#ff6b8a'];

export default function AnalyticsPage() {
  const [summary, setSummary] = useState(null);
  const [demands, setDemands] = useState([]);

  useEffect(() => {
    Promise.all([api.getSummary(), api.getDemands()]).then(([s, d]) => {
      setSummary(s);
      setDemands(d);
    });
  }, []);

  if (!summary) return <div style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }} className="pulse">Loading analytics…</div>;

  const byUnit = Object.entries(summary.by_business_unit);
  const byChannel = Object.entries(summary.by_channel);
  const maxUnit = Math.max(...byUnit.map(x => x[1]), 1);
  const maxChannel = Math.max(...byChannel.map(x => x[1]), 1);

  // Skills aggregation
  const skillMap = {};
  demands.forEach(d => (d.skill_sets || []).forEach(s => { skillMap[s] = (skillMap[s] || 0) + 1; }));
  const skills = Object.entries(skillMap).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const maxSkill = Math.max(...skills.map(x => x[1]), 1);

  // Resource per unit
  const resourceByUnit = {};
  demands.forEach(d => { resourceByUnit[d.business_unit] = (resourceByUnit[d.business_unit] || 0) + d.resource_count; });
  const resByUnit = Object.entries(resourceByUnit).sort((a, b) => b[1] - a[1]);
  const maxRes = Math.max(...resByUnit.map(x => x[1]), 1);

  return (
    <div style={styles.page} className="fade-in">
      <div>
        <h1 style={styles.h1}>Analytics & Insights</h1>
        <p style={styles.sub}>Deep-dive into AI demand patterns and resource distribution</p>
      </div>

      {/* Summary tiles */}
      <div style={styles.tileRow}>
        {[
          { label: 'Avg Resources / Demand', value: (summary.total_resources_demanded / (summary.total_demands || 1)).toFixed(1), color: 'var(--accent)' },
          { label: 'RFP Conversion Rate', value: `${Math.round((summary.project_count / (summary.total_demands || 1)) * 100)}%`, color: 'var(--teal)' },
          { label: 'High Priority Rate', value: `${Math.round((summary.high_priority_count / (summary.total_demands || 1)) * 100)}%`, color: 'var(--rose)' },
          { label: 'AI Club Available Pool', value: `${(summary.ai_club_size * 0.1 / 1000).toFixed(1)}K`, color: 'var(--violet)' },
        ].map(t => (
          <div key={t.label} style={styles.tile}>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: 32, fontWeight: 800, color: t.color }}>{t.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{t.label}</div>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div style={styles.grid}>
        {/* By Unit bars */}
        <div style={styles.card}>
          <SectionTitle>Demands by Business Unit</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
            {byUnit.map(([unit, count], i) => (
              <HBar key={unit} label={unit} value={count} max={maxUnit} color={UNIT_COLORS[i % UNIT_COLORS.length]} />
            ))}
          </div>
        </div>

        {/* Skills */}
        <div style={styles.card}>
          <SectionTitle>Top Skill Sets in Demand</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
            {skills.map(([skill, count]) => (
              <HBar key={skill} label={skill} value={count} max={maxSkill} color="var(--teal)" />
            ))}
          </div>
        </div>

        {/* Resources by unit */}
        <div style={styles.card}>
          <SectionTitle>Resource Demand by Unit</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
            {resByUnit.map(([unit, count], i) => (
              <HBar key={unit} label={unit} value={count} max={maxRes} color={UNIT_COLORS[i % UNIT_COLORS.length]} suffix=" FTEs" />
            ))}
          </div>
        </div>

        {/* Channel breakdown */}
        <div style={styles.card}>
          <SectionTitle>Fulfillment Channel Breakdown</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
            {byChannel.map(([ch, count], i) => (
              <HBar key={ch} label={ch} value={count} max={maxChannel} color={CHANNEL_COLORS[i % CHANNEL_COLORS.length]} />
            ))}
          </div>
          <div style={{ marginTop: 20, padding: '14px', background: 'var(--bg3)', borderRadius: 10, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, fontWeight: 700, letterSpacing: 0.5 }}>FULFILLMENT MIX</div>
            <div style={{ display: 'flex', height: 20, borderRadius: 10, overflow: 'hidden', gap: 2 }}>
              {byChannel.map(([ch, count], i) => (
                <div key={ch} style={{
                  flex: count,
                  background: CHANNEL_COLORS[i % CHANNEL_COLORS.length],
                  title: ch,
                }} />
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginTop: 10 }}>
              {byChannel.map(([ch], i) => (
                <div key={ch} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }} />
                  <span style={{ fontSize: 11, color: 'var(--text3)' }}>{ch}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HBar({ label, value, max, color, suffix = '' }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
        <span style={{ fontSize: 12, color, fontWeight: 700 }}>{value}{suffix}</span>
      </div>
      <div style={{ height: 8, background: 'var(--bg3)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${(value / max) * 100}%`, background: color, borderRadius: 4, boxShadow: `0 0 10px ${color}60`, transition: 'width 0.8s ease' }} />
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return <div style={{ fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700, color: 'var(--text2)', letterSpacing: 0.3 }}>{children}</div>;
}

const styles = {
  page: { padding: '32px', display: 'flex', flexDirection: 'column', gap: 24, overflowY: 'auto', height: '100%' },
  h1: { fontFamily: 'var(--font-head)', fontSize: 24, fontWeight: 800, color: 'var(--text)', marginBottom: 4 },
  sub: { fontSize: 13, color: 'var(--text3)' },
  tileRow: { display: 'flex', gap: 16, flexWrap: 'wrap' },
  tile: { flex: '1 1 180px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 20 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 },
};