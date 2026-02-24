import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import DepositModal from '../components/DepositModal';
import { useAuth } from '../lib/auth';
import { getTrades } from '../lib/api';
import styles from '../styles/History.module.css';

export default function History() {
  const router = useRouter();
  const { user, balance, loading, refreshBalance, logout } = useAuth();
  const [showDeposit, setShowDeposit] = useState(false);
  const [trades, setTrades] = useState([]);
  const [filter, setFilter] = useState('all');
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await getTrades();
        setTrades(res.data.trades || []);
      } catch {}
      finally { setFetching(false); }
    })();
  }, [user]);

  const filtered = trades.filter(t => filter === 'all' || t.outcome === filter);
  const wins = trades.filter(t => t.outcome === 'win').length;
  const losses = trades.filter(t => t.outcome === 'loss').length;
  const totalPnL = trades.reduce((s, t) => s + (t.profit_loss || 0), 0);
  const winRate = trades.length > 0 ? ((wins / trades.length) * 100).toFixed(1) : '0.0';

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div className="spinner" style={{ width: '40px', height: '40px' }} />
    </div>
  );

  if (!user) return null;

  return (
    <>
      <Header user={user} balance={balance} onDeposit={() => setShowDeposit(true)} onLogout={logout} />
      <div className="page-layout" style={{ paddingTop: '90px' }}>
        <Sidebar />
        <main className="main-content">
          <div className={styles.histHeader}>
            <div>
              <h1 className={styles.histTitle}>Trade History</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{trades.length} total trades</p>
            </div>
            <button className="btn btn-success" onClick={() => router.push('/trade')}>
              💹 New Trade
            </button>
          </div>

          {/* Summary */}
          <div className={styles.summaryGrid}>
            <div className={styles.summaryCard}>
              <div className={styles.summaryLabel}>Win Rate</div>
              <div className={`${styles.summaryValue} ${parseFloat(winRate) >= 50 ? 'text-green' : 'text-red'}`}>{winRate}%</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.summaryLabel}>Wins</div>
              <div className={`${styles.summaryValue} text-green`}>{wins}</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.summaryLabel}>Losses</div>
              <div className={`${styles.summaryValue} text-red`}>{losses}</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.summaryLabel}>Net P&L</div>
              <div className={`${styles.summaryValue} ${totalPnL >= 0 ? 'text-green' : 'text-red'}`}>
                {totalPnL >= 0 ? '+' : ''}KES {Math.abs(totalPnL).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          {/* Filter */}
          <div className={styles.filterRow}>
            {['all', 'win', 'loss', 'pending'].map(f => (
              <button
                key={f}
                className={`${styles.filterBtn} ${filter === f ? styles.filterBtnActive : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
                <span className={styles.filterCount}>
                  {f === 'all' ? trades.length : trades.filter(t => t.outcome === f).length}
                </span>
              </button>
            ))}
          </div>

          <div className="card">
            {fetching ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <div className="spinner" style={{ width: '32px', height: '32px', margin: '0 auto' }} />
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
                <p>No trades found</p>
                <button className="btn btn-primary" onClick={() => router.push('/trade')} style={{ marginTop: '16px' }}>
                  Start Trading
                </button>
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Asset</th>
                    <th>Direction</th>
                    <th>Amount</th>
                    <th>Entry Price</th>
                    <th>Exit Price</th>
                    <th>Duration</th>
                    <th>Result</th>
                    <th>P&L</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((trade, i) => (
                    <tr key={trade.id}>
                      <td className="text-muted">{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{trade.asset}</td>
                      <td>
                        <span className={`badge ${trade.direction === 'up' ? 'badge-up' : 'badge-down'}`}>
                          {trade.direction === 'up' ? '▲ UP' : '▼ DOWN'}
                        </span>
                      </td>
                      <td>KES {Number(trade.amount).toLocaleString()}</td>
                      <td>{Number(trade.entry_price || 0).toFixed(4)}</td>
                      <td>{trade.exit_price ? Number(trade.exit_price).toFixed(4) : '—'}</td>
                      <td className="text-muted">{trade.duration}s</td>
                      <td>
                        {trade.outcome === 'win' && <span className="badge badge-up">WIN ✓</span>}
                        {trade.outcome === 'loss' && <span className="badge badge-down">LOSS ✗</span>}
                        {trade.outcome === 'pending' && <span className="badge" style={{ background: 'rgba(255,215,0,0.1)', color: 'var(--accent-yellow)', border: '1px solid rgba(255,215,0,0.3)' }}>ACTIVE</span>}
                      </td>
                      <td>
                        {trade.outcome === 'win' && <span className="text-green">+KES {Number(trade.profit_loss || 0).toFixed(0)}</span>}
                        {trade.outcome === 'loss' && <span className="text-red">-KES {Number(trade.amount).toFixed(0)}</span>}
                        {trade.outcome === 'pending' && <span className="text-muted">—</span>}
                      </td>
                      <td className="text-muted text-sm">
                        {new Date(trade.created_at).toLocaleDateString('en-KE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>
      {showDeposit && <DepositModal onClose={() => setShowDeposit(false)} onSuccess={refreshBalance} />}
    </>
  );
}
