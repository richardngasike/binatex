import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import DepositModal from '../components/DepositModal';
import { useAuth } from '../lib/auth';
import { getTrades, getActiveTrades } from '../lib/api';
import styles from '../styles/Dashboard.module.css';

export default function Dashboard() {
  const router = useRouter();
  const { user, balance, loading, refreshBalance, logout } = useAuth();
  const [showDeposit, setShowDeposit] = useState(false);
  const [trades, setTrades] = useState([]);
  const [activeTrades, setActiveTrades] = useState([]);
  const [stats, setStats] = useState({ totalTrades: 0, wins: 0, losses: 0, totalPnL: 0 });

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  const loadData = useCallback(async () => {
    try {
      const [histRes, activeRes] = await Promise.all([getTrades(), getActiveTrades()]);
      const h = histRes.data.trades || [];
      setTrades(h.slice(0, 5));
      setActiveTrades(activeRes.data.trades || []);

      const wins = h.filter(t => t.outcome === 'win').length;
      const losses = h.filter(t => t.outcome === 'loss').length;
      const totalPnL = h.reduce((s, t) => s + (t.profit_loss || 0), 0);
      setStats({ totalTrades: h.length, wins, losses, totalPnL });
    } catch {}
  }, []);

  useEffect(() => {
    if (user) loadData();
  }, [user, loadData]);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div className="spinner" style={{ width: '40px', height: '40px' }} />
    </div>
  );

  if (!user) return null;

  const winRate = stats.totalTrades > 0 ? ((stats.wins / stats.totalTrades) * 100).toFixed(1) : '0.0';

  return (
    <>
      <Header
        user={user}
        balance={balance}
        onDeposit={() => setShowDeposit(true)}
        onLogout={logout}
      />
      <div className="page-layout" style={{ paddingTop: '90px' }}>
        <Sidebar />
        <main className="main-content">
          <div className={styles.dashHeader}>
            <div>
              <h1 className={styles.dashTitle}>
                Welcome back, {user.full_name?.split(' ')[0]} 👋
              </h1>
              <p className={styles.dashSub}>Here's your trading overview</p>
            </div>
            <button className="btn btn-success" onClick={() => router.push('/trade')}>
              💹 Trade Now
            </button>
          </div>

          {/* Stats Grid */}
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <div className={styles.statCardLabel}>Wallet Balance</div>
              <div className={`${styles.statCardValue} text-green`}>
                KES {Number(balance).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
              </div>
              <button
                className={styles.statCardAction}
                onClick={() => setShowDeposit(true)}
              >
                + Deposit
              </button>
            </div>

            <div className={styles.statCard}>
              <div className={styles.statCardLabel}>Total Trades</div>
              <div className={styles.statCardValue}>{stats.totalTrades}</div>
              <div className={styles.statCardSub}>All time</div>
            </div>

            <div className={styles.statCard}>
              <div className={styles.statCardLabel}>Win Rate</div>
              <div className={`${styles.statCardValue} ${parseFloat(winRate) >= 50 ? 'text-green' : 'text-red'}`}>
                {winRate}%
              </div>
              <div className={styles.statCardSub}>{stats.wins}W / {stats.losses}L</div>
            </div>

            <div className={styles.statCard}>
              <div className={styles.statCardLabel}>Total P&L</div>
              <div className={`${styles.statCardValue} ${stats.totalPnL >= 0 ? 'text-green' : 'text-red'}`}>
                {stats.totalPnL >= 0 ? '+' : ''}KES {Number(stats.totalPnL).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
              </div>
              <div className={styles.statCardSub}>Net profit/loss</div>
            </div>
          </div>

          <div className={styles.dashGrid}>
            {/* Active Trades */}
            <div className="card">
              <h3 className={styles.cardTitle}>🟢 Active Trades</h3>
              {activeTrades.length === 0 ? (
                <div className={styles.emptyState}>
                  <div style={{ fontSize: '40px' }}>📊</div>
                  <p>No active trades</p>
                  <button className="btn btn-primary" onClick={() => router.push('/trade')} style={{ marginTop: '12px' }}>
                    Place a Trade
                  </button>
                </div>
              ) : (
                <div className={styles.activeTradesList}>
                  {activeTrades.map(trade => (
                    <ActiveTradeRow key={trade.id} trade={trade} />
                  ))}
                </div>
              )}
            </div>

            {/* Recent Trades */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 className={styles.cardTitle}>📋 Recent Trades</h3>
                <button className={styles.seeAll} onClick={() => router.push('/history')}>See All →</button>
              </div>
              {trades.length === 0 ? (
                <div className={styles.emptyState}>
                  <div style={{ fontSize: '40px' }}>📈</div>
                  <p>No trade history yet</p>
                </div>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Asset</th>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trades.map(trade => (
                      <tr key={trade.id}>
                        <td>{trade.asset}</td>
                        <td>
                          <span className={`badge ${trade.direction === 'up' ? 'badge-up' : 'badge-down'}`}>
                            {trade.direction === 'up' ? '▲ UP' : '▼ DOWN'}
                          </span>
                        </td>
                        <td>KES {Number(trade.amount).toLocaleString()}</td>
                        <td>
                          {trade.outcome === 'win' && <span className="text-green">+KES {Number(trade.profit_loss).toFixed(0)}</span>}
                          {trade.outcome === 'loss' && <span className="text-red">-KES {Number(trade.amount).toFixed(0)}</span>}
                          {trade.outcome === 'pending' && <span className="text-muted">Pending</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Quick Trade CTA */}
          <div className={styles.quickTradeBanner}>
            <div>
              <h3>Ready to Trade?</h3>
              <p>Access 50+ assets with up to 85% payout on winning trades</p>
            </div>
            <button className="btn btn-success" onClick={() => router.push('/trade')}>
              💹 Open Trading Platform
            </button>
          </div>
        </main>
      </div>

      {showDeposit && (
        <DepositModal
          onClose={() => setShowDeposit(false)}
          onSuccess={refreshBalance}
        />
      )}
    </>
  );
}

function ActiveTradeRow({ trade }) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const update = () => {
      const end = new Date(trade.expires_at).getTime();
      const now = Date.now();
      const diff = Math.max(0, Math.floor((end - now) / 1000));
      const m = Math.floor(diff / 60).toString().padStart(2, '0');
      const s = (diff % 60).toString().padStart(2, '0');
      setTimeLeft(`${m}:${s}`);
    };
    update();
    const iv = setInterval(update, 1000);
    return () => clearInterval(iv);
  }, [trade.expires_at]);

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px',
      background: 'var(--bg-secondary)',
      borderRadius: '8px',
      marginBottom: '8px',
      border: '1px solid var(--border)',
    }}>
      <div>
        <div style={{ fontWeight: 600, fontSize: '14px' }}>{trade.asset}</div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          KES {Number(trade.amount).toLocaleString()}
        </div>
      </div>
      <span className={`badge ${trade.direction === 'up' ? 'badge-up' : 'badge-down'}`}>
        {trade.direction === 'up' ? '▲ UP' : '▼ DOWN'}
      </span>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: 'var(--accent-yellow)' }}>
        ⏱ {timeLeft}
      </div>
    </div>
  );
}
