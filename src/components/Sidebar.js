import Link from 'next/link';
import { useRouter } from 'next/router';
// styles loaded globally via globals.css

const sidebarItems = [
  { href: '/dashboard', icon: '📊', label: 'Dashboard' },
  { href: '/trade', icon: '💹', label: 'Trade Now' },
  { href: '/history', icon: '📋', label: 'Trade History' },
  { href: '/wallet', icon: '💳', label: 'Wallet' },
  { href: '/profile', icon: '👤', label: 'Profile' },
];

export default function Sidebar() {
  const router = useRouter();

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <div className="sidebar-label">Menu</div>
        {sidebarItems.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={`sidebar-item ${router.pathname === item.href ? 'active' : ''}`}
          >
            <span className="sidebar-icon">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </div>

      <div className="sidebar-divider" />

      <div className="market-status">
        <div className="market-status-label">Market Status</div>
        <div className="market-status-value">
          <div className="market-dot" />
          OPEN 24/7
        </div>
      </div>
    </aside>
  );
}
