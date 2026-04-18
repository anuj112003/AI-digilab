import React from 'react';

export default function KpiCard({ label, value, sub, color = 'var(--accent)', icon, glow }) {
  return (
    <div style={{ ...styles.card, boxShadow: `0 4px 24px ${glow || 'rgba(0,0,0,0.3)'}` }}>
      <div style={{ ...styles.iconWrap, background: glow || 'var(--accent-glow)', color }}>
        {icon}
      </div>
      <div style={{ ...styles.value, color }}>{value}</div>
      <div style={styles.label}>{label}</div>
      {sub && <div style={styles.sub}>{sub}</div>}
    </div>
  );
}

const styles = {
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px',
    flex: '1 1 160px',
    minWidth: 0,
    transition: 'transform 0.2s, border-color 0.2s',
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 18,
    marginBottom: 12,
  },
  value: {
    fontFamily: 'var(--font-head)',
    fontSize: 30,
    fontWeight: 800,
    lineHeight: 1,
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
    color: 'var(--text2)',
    fontWeight: 500,
  },
  sub: {
    fontSize: 11,
    color: 'var(--text3)',
    marginTop: 4,
  },
};