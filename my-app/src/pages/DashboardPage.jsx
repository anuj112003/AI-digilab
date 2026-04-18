import React, { useEffect, useState } from 'react';
import KpiCard from '../components/KpiCard';
import { api } from '../api';

const UNIT_COLORS = {
  Retail: '#4f8cff', Manufacturing: '#00d4b4', TTH: '#ffb347',
  HR: '#a78bfa', TAG: '#ff6b8a', Other: '#34d399'
};
const CHANNEL_COLORS = {
  Internal: '#4f8cff', Partner: '#00d4b4', CrowdSourcing: '#ffb347',
  Trainee: '#a78bfa', AIClub: '#ff6b8a'
};

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSummary().then(setSummary).finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (!summary) return null;

  const byUnit = Object.entries(summary.by_business_unit || {});
  const byChannel = Object.entries(summary.by_channel || {});
  const byGeo = Object.entries(summary.by_geography || {});
  const byStatus = Object.entries(summary.by_status || {});
  const maxUnit = Math.max(...byUnit.map(x => x[1]), 1);
  const maxChannel = Math.max(...byChannel.map(x => x[1]), 1);

  return (
    <div style={styles.page} className="fade-in">
      {/* Page Header */}
      <div style={styles.pageHeader}>
        <div>
          <h1 style={styles.h1}>AI Demand Intelligence</h1>
          <p style={styles.sub}>AI Digital Lab · Trivandrum · Real-time Pipeline Overview</p>
        </div>
        <div style={styles.dateBadge}>
          <span style={{ color: 'var(--teal)', fontSize: 10, fontWeight: 700 }}>LIVE</span>
          <span style={{ color: 'var(--text2)', fontSize: 12 }}>
            {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* KPI Row */}
      <div style={styles.kpiRow}>
        <KpiCard label="Total Demands" value={summary.total_demands} icon="◈" color="var(--accent)" glow="rgba(79,140,255,0.15)" sub="Active pipeline" />
        <KpiCard label="RFP Stage" value={summary.rfp_count} icon="◎" color="var(--amber)" glow="var(--amber-glow)" sub="Pre-sales / proposals" />
        <KpiCard label="Project Stage" value={summary.project_count} icon="⬡" color="var(--teal)" glow="var(--teal-glow)" sub="Confirmed work" />
        <KpiCard label="Resources Needed" value={summary.total_resources_demanded} icon="◉" color="var(--violet)" glow="var(--violet-glow)" sub="Across all demands" />
        <KpiCard label="High Priority" value={summary.high_priority_count} icon="▲" color="var(--rose)" glow="var(--rose-glow)" sub="Urgent demands" />
      </div>

      {/* Charts row */}
      <div style={styles.chartsRow}>
        {/* By Business Unit */}
        <div style={styles.chartCard}>
          <div style={styles.chartTitle}>Demands by Business Unit</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
            {byUnit.map(([unit, count]) => (
              <div key={unit}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{unit}</span>
                  <span style={{ fontSize: 12, color: UNIT_COLORS[unit] || '#fff', fontWeight: 700 }}>{count}</span>
                </div>
                <div style={styles.barBg}>
                  <div style={{
                    height: '100%',
                    width: `${(count / maxUnit) * 100}%`,
                    background: UNIT_COLORS[unit] || 'var(--accent)',
                    borderRadius: 3,
                    transition: 'width 0.8s ease',
                    boxShadow: `0 0 8px ${UNIT_COLORS[unit] || 'var(--accent)'}60`,
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By Channel */}
        <div style={styles.chartCard}>
          <div style={styles.chartTitle}>Fulfillment Channels</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
            {byChannel.map(([ch, count]) => (
              <div key={ch}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{ch}</span>
                  <span style={{ fontSize: 12, color: CHANNEL_COLORS[ch] || '#fff', fontWeight: 700 }}>{count}</span>
                </div>
                <div style={styles.barBg}>
                  <div style={{
                    height: '100%',
                    width: `${(count / maxChannel) * 100}%`,
                    background: CHANNEL_COLORS[ch] || 'var(--accent)',
                    borderRadius: 3,
                    boxShadow: `0 0 8px ${CHANNEL_COLORS[ch] || 'var(--accent)'}60`,
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stage donut & Geo */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
          {/* Stage */}
          <div style={{ ...styles.chartCard, flex: 'unset' }}>
            <div style={styles.chartTitle}>Stage Split</div>
            <div style={{ display: 'flex', gap: 24, marginTop: 12, alignItems: 'center' }}>
              <DonutChart
                rfp={summary.rfp_count}
                project={summary.project_count}
                total={summary.total_demands}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <LegendItem color="var(--amber)" label="RFP" value={summary.rfp_count} />
                <LegendItem color="var(--teal)" label="Project" value={summary.project_count} />
              </div>
            </div>
          </div>

          {/* Status */}
          <div style={{ ...styles.chartCard, flex: 'unset' }}>
            <div style={styles.chartTitle}>By Status</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              {byStatus.map(([st, cnt]) => (
                <StatusPill key={st} status={st} count={cnt} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Team Capacity Row */}
      <div style={styles.capacityRow}>
        <CapacityCard label="Lab Team" value={summary.team_size} total={summary.team_size} engaged={Math.round(summary.team_size * summary.active_engagement_pct / 100)} color="var(--accent)" />
        <CapacityCard label="AI Club Members" value={summary.ai_club_size} total={summary.ai_club_size} engaged={Math.round(summary.ai_club_size * 0.1)} color="var(--violet)" isLarge />
        <GeoCard data={byGeo} />
      </div>
    </div>
  );
}

function DonutChart({ rfp, project, total }) {
  const size = 90;
  const r = 34;
  const c = 2 * Math.PI * r;
  const rfpPct = total ? rfp / total : 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ flexShrink: 0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth={14} />
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke="var(--teal)" strokeWidth={14}
        strokeDasharray={`${c * (1 - rfpPct)} ${c * rfpPct}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
      />
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke="var(--amber)" strokeWidth={14}
        strokeDasharray={`${c * rfpPct} ${c * (1 - rfpPct)}`}
        strokeLinecap="round"
        transform={`rotate(${-90 + 360 * (1 - rfpPct)} ${size/2} ${size/2})`}
      />
      <text x={size/2} y={size/2 + 5} textAnchor="middle" fill="var(--text)" fontSize={14} fontWeight="800" fontFamily="Syne, sans-serif">{total}</text>
    </svg>
  );
}

function LegendItem({ color, label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 10, height: 10, borderRadius: 3, background: color }} />
      <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
      <span style={{ fontSize: 12, fontWeight: 700, color, marginLeft: 'auto' }}>{value}</span>
    </div>
  );
}

function StatusPill({ status, count }) {
  const colors = { 'Open': 'var(--accent)', 'In Progress': 'var(--teal)', 'On Hold': 'var(--amber)', 'Closed': 'var(--text3)' };
  const c = colors[status] || 'var(--text2)';
  return (
    <div style={{
      padding: '6px 12px', borderRadius: 20,
      background: c + '22', border: `1px solid ${c}44`,
      display: 'flex', gap: 6, alignItems: 'center',
    }}>
      <span style={{ fontSize: 11, color: c, fontWeight: 600 }}>{status}</span>
      <span style={{ fontSize: 13, color: c, fontWeight: 800 }}>{count}</span>
    </div>
  );
}

function CapacityCard({ label, value, total, engaged, color, isLarge }) {
  const pct = Math.round((engaged / total) * 100);
  return (
    <div style={{ ...styles.chartCard, flex: '0 0 auto', minWidth: 180 }}>
      <div style={styles.chartTitle}>{label}</div>
      <div style={{ fontFamily: 'var(--font-head)', fontSize: isLarge ? 26 : 36, fontWeight: 800, color, marginTop: 8 }}>
        {isLarge ? value.toLocaleString() : value}
      </div>
      <div style={{ marginTop: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 11, color: 'var(--text3)' }}>Engaged</span>
          <span style={{ fontSize: 11, color }}>{pct}%</span>
        </div>
        <div style={styles.barBg}>
          <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, boxShadow: `0 0 8px ${color}60` }} />
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{engaged.toLocaleString()} of {total.toLocaleString()} active</div>
      </div>
    </div>
  );
}

function GeoCard({ data }) {
  const total = data.reduce((s, [, v]) => s + v, 0) || 1;
  const geoColors = { Trivandrum: 'var(--accent)', Bangalore: 'var(--teal)', Mumbai: 'var(--amber)', Remote: 'var(--violet)', Chennai: 'var(--rose)', Other: 'var(--green)' };
  return (
    <div style={{ ...styles.chartCard, flex: 1 }}>
      <div style={styles.chartTitle}>Demand by Geography</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
        {data.map(([geo, count]) => (
          <div key={geo} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: geoColors[geo] || 'var(--text2)', flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'var(--text2)', flex: 1 }}>{geo}</span>
            <div style={{ flex: 2, ...styles.barBg }}>
              <div style={{ height: '100%', width: `${(count / total) * 100}%`, background: geoColors[geo] || 'var(--accent)', borderRadius: 3 }} />
            </div>
            <span style={{ fontSize: 12, color: geoColors[geo] || 'var(--text)', fontWeight: 700, minWidth: 20, textAlign: 'right' }}>{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Loader() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text2)' }}>
      <span className="pulse">Loading dashboard…</span>
    </div>
  );
}

const styles = {
  page: { padding: '32px', display: 'flex', flexDirection: 'column', gap: 24, overflowY: 'auto', height: '100%' },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  h1: { fontFamily: 'var(--font-head)', fontSize: 26, fontWeight: 800, color: 'var(--text)', marginBottom: 4 },
  sub: { fontSize: 13, color: 'var(--text3)' },
  dateBadge: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2, padding: '8px 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10 },
  kpiRow: { display: 'flex', gap: 16, flexWrap: 'wrap' },
  chartsRow: { display: 'flex', gap: 16, flexWrap: 'wrap' },
  chartCard: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px',
    flex: 1,
    minWidth: 200,
  },
  chartTitle: { fontFamily: 'var(--font-head)', fontSize: 13, fontWeight: 700, color: 'var(--text2)', letterSpacing: 0.3 },
  barBg: { height: 6, background: 'var(--bg3)', borderRadius: 3, overflow: 'hidden' },
  capacityRow: { display: 'flex', gap: 16, flexWrap: 'wrap' },
};