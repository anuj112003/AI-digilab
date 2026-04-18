import React from 'react';

const NAV = [
  { key: 'dashboard', icon: '⬡', label: 'Dashboard' },
  { key: 'pipeline', icon: '◈', label: 'Pipeline' },
  { key: 'analytics', icon: '◉', label: 'Analytics' },
  { key: 'resources', icon: '◎', label: 'Resources' },
  { key: 'reports', icon: '▣', label: 'Reports' },
];

export default function Sidebar({ active, onChange }) {
  return (
    <aside style={styles.sidebar}>
      {/* Logo */}
      <div style={styles.logo}>
        <div style={styles.logoIcon}>
          <span style={{ fontSize: 20 }}>⬡</span>
        </div>
        <div>
          <div style={styles.logoTitle}>AI Digital Lab</div>
          <div style={styles.logoSub}>Demand Intelligence</div>
        </div>
      </div>

      {/* Team badge */}
      <div style={styles.badge}>
        <div style={styles.badgeDot} />
        <div>
          <div style={{ color: 'var(--text)', fontWeight: 600, fontSize: 13 }}>50 Members</div>
          <div style={{ color: 'var(--teal)', fontSize: 11 }}>60% AI Engaged</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1 }}>
        <div style={styles.navLabel}>NAVIGATION</div>
        {NAV.map(n => (
          <button
            key={n.key}
            onClick={() => onChange(n.key)}
            style={{
              ...styles.navItem,
              ...(active === n.key ? styles.navActive : {}),
            }}
          >
            <span style={styles.navIcon}>{n.icon}</span>
            <span>{n.label}</span>
            {active === n.key && <span style={styles.navPip} />}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div style={styles.footer}>
        <div style={styles.aiClub}>
          <div style={{ color: 'var(--violet)', fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>AI CLUB</div>
          <div style={{ color: 'var(--text)', fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-head)' }}>15,000</div>
          <div style={{ color: 'var(--text2)', fontSize: 11 }}>Active Members</div>
        </div>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: 220,
    minHeight: '100vh',
    background: 'var(--bg2)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '0 0 24px 0',
    flexShrink: 0,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '28px 20px 20px',
    borderBottom: '1px solid var(--border)',
    marginBottom: 16,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    background: 'linear-gradient(135deg, var(--accent), var(--teal))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    flexShrink: 0,
  },
  logoTitle: {
    fontFamily: 'var(--font-head)',
    fontWeight: 700,
    fontSize: 14,
    color: 'var(--text)',
    lineHeight: 1.2,
  },
  logoSub: {
    fontSize: 10,
    color: 'var(--text3)',
    letterSpacing: 0.5,
  },
  badge: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    margin: '0 12px 20px',
    padding: '10px 12px',
    background: 'var(--teal-glow)',
    border: '1px solid rgba(0,212,180,0.2)',
    borderRadius: 10,
  },
  badgeDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: 'var(--teal)',
    boxShadow: '0 0 8px var(--teal)',
    flexShrink: 0,
  },
  navLabel: {
    fontSize: 10,
    color: 'var(--text3)',
    letterSpacing: 1.5,
    padding: '0 20px 8px',
    fontWeight: 600,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    padding: '11px 20px',
    border: 'none',
    background: 'transparent',
    color: 'var(--text2)',
    fontSize: 13,
    fontWeight: 500,
    textAlign: 'left',
    borderRadius: 0,
    transition: 'all 0.2s',
    position: 'relative',
    cursor: 'pointer',
  },
  navActive: {
    background: 'var(--accent-glow)',
    color: 'var(--accent2)',
    fontWeight: 600,
    borderRight: '2px solid var(--accent)',
  },
  navIcon: {
    fontSize: 16,
    width: 20,
    textAlign: 'center',
  },
  navPip: {
    marginLeft: 'auto',
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: 'var(--accent)',
    boxShadow: '0 0 6px var(--accent)',
  },
  footer: {
    padding: '0 12px',
    marginTop: 'auto',
  },
  aiClub: {
    padding: '16px',
    background: 'var(--violet-glow)',
    border: '1px solid rgba(167,139,250,0.2)',
    borderRadius: 12,
    textAlign: 'center',
  },
};