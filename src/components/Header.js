import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
// styles loaded globally via globals.css

const TICKER_DATA = [
  { symbol: 'EUR/USD', price: '1.0842', change: '+0.12%', up: true },
  { symbol: 'GBP/USD', price: '1.2673', change: '-0.08%', up: false },
  { symbol: 'USD/JPY', price: '149.83', change: '+0.24%', up: true },
  { symbol: 'BTC/USD', price: '67,420', change: '+1.32%', up: true },
  { symbol: 'ETH/USD', price: '3,218', change: '-0.45%', up: false },
  { symbol: 'GOLD', price: '2,318', change: '+0.67%', up: true },
  { symbol: 'OIL', price: '78.42', change: '-0.22%', up: false },
  { symbol: 'S&P500', price: '5,124', change: '+0.38%', up: true },
  { symbol: 'AUD/USD', price: '0.6521', change: '-0.15%', up: false },
  { symbol: 'USD/CHF', price: '0.9012', change: '+0.09%', up: true },
];

export default function Header({ user, balance, onDeposit, onLogout }) {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [displayBalance, setDisplayBalance] = useState(balance || 0);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setDisplayBalance(balance || 0);
  }, [balance]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Trade page is public; others require login
  const navLinks = user
    ? [
        { href: '/dashboard', label: 'Dashboard' },
        { href: '/trade', label: 'Trade' },
        { href: '/history', label: 'History' },
        { href: '/wallet', label: 'Wallet' },
      ]
    : [
        { href: '/trade', label: '🔴 Live Markets' },
        { href: '/register', label: 'Register' },
        { href: '/login', label: 'Login' },
      ];

  const isActive = (href) => router.pathname === href;
  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <>
      <header className="header">
        <div className="header-left">
          <Link href="/dashboard" className="logo">
            <div className="logo-icon">B</div>
            <span className="logo-text">BINATEX</span>
          </Link>
          <nav className="header-nav">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive(link.href) ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="header-right">
          <div className="live-indicator">
            <div className="live-dot" />
            LIVE
          </div>

          {user && (
            <div className="balance-display">
              <div>
                <div className="balance-label">Balance</div>
                <div className="balance-value">
                  KES {Number(displayBalance).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>
          )}

          {user && (
            <button className="header-btn btn-deposit" onClick={onDeposit}>
              + Deposit
            </button>
          )}

          {user && (
            <div className="user-menu" ref={dropdownRef}>
              <div
                className="user-avatar"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                {initials}
              </div>
              {dropdownOpen && (
                <div className="user-dropdown">
                  <div className="dropdown-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '14px' }}>{user.full_name}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{user.email}</span>
                  </div>
                  <div className="dropdown-item" onClick={() => { router.push('/profile'); setDropdownOpen(false); }}>
                    👤 Profile
                  </div>
                  <div className="dropdown-item" onClick={() => { router.push('/wallet'); setDropdownOpen(false); }}>
                    💳 Wallet
                  </div>
                  <div className="dropdown-item" onClick={() => { router.push('/history'); setDropdownOpen(false); }}>
                    📊 Trade History
                  </div>
                  <div className="dropdown-item danger" onClick={onLogout}>
                    🚪 Logout
                  </div>
                </div>
              )}
            </div>
          )}

          {!user && (
            <>
              <Link href="/login" className="btn btn-outline header-btn">Login</Link>
              <Link href="/register" className="btn btn-primary header-btn">Register</Link>
            </>
          )}

          <div className="hamburger" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <span />
            <span />
            <span />
          </div>
        </div>
      </header>

      {/* Ticker Bar */}
      <div className="ticker-bar">
        <div className="ticker-track">
          {[...TICKER_DATA, ...TICKER_DATA].map((item, i) => (
            <div key={i} className="ticker-item">
              <span className="ticker-symbol">{item.symbol}</span>
              <span className="ticker-price">{item.price}</span>
              <span className={`ticker-change ${item.up ? 'up' : 'down'}`}>{item.change}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div style={{
          position: 'fixed',
          top: '70px',
          left: 0,
          right: 0,
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
          zIndex: 999,
          padding: '12px',
          animation: 'fadeInUp 0.2s ease'
        }}>
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${isActive(link.href) ? 'active' : ''}`}
              style={{ display: 'block', padding: '12px 16px', marginBottom: '4px' }}
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
