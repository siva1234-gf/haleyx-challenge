import { NavLink } from 'react-router-dom';

const links = [
  { to: '/',                 label: 'Workflows',        ico: '📦' },
  { to: '/editor',           label: 'Workflow Editor',  ico: '⚙️' },
  { to: '/rules',            label: 'Rules',            ico: '📐' },
  { to: '/execute',          label: 'Execute Workflow', ico: '▶️' },
  { to: '/executions',       label: 'Execution Logs',   ico: '📋' },
  { to: '/login',            label: 'Sign Out',         ico: '🚪' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sb-logo">
        <div className="sb-logo-icon">⚡</div>
        <div>
          <div className="sb-logo-text">Workflow Engine</div>
          <div className="sb-logo-sub">Automation Platform</div>
        </div>
      </div>

      <nav className="sb-nav">
        <div className="sb-label">Main Menu</div>
        {links.map(({ to, label, ico }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `sb-item${isActive ? ' active' : ''}`}
          >
            <span className="ico">{ico}</span>
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sb-foot">
        <span className="dot-live" />
        Backend Connected
      </div>
    </aside>
  );
}
