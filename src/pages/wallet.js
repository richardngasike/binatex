import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import DepositModal from '../components/DepositModal';
import { useAuth } from '../lib/auth';
import { getTransactions } from '../lib/api';
import styles from '../styles/Wallet.module.css';

export default function Wallet() {
  const router = useRouter();
  const { user, balance, loading, refreshBalance, logout } = useAuth();
  const [showDeposit, setShowDeposit] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await getTransactions();
        setTransactions(res.data.transactions || []);
      } catch {}
      finally { setFetching(false); }
    })();
  }, [user]);

  const deposits = transactions.filter(t => t.type === 'deposit');
  const totalDeposited = deposits.reduce((s, t) => s + (t.amount || 0), 0);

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
          <h1 className={styles.walletTitle}>Wallet</h1>

          <div className={styles.walletGrid}>
            <div className={styles.balanceCard}>
              <div className={styles.balanceCardBg} />
              <div className={styles.balanceCardLabel}>Available Balance</div>
              <div className={styles.balanceCardAmount}>
                KES {Number(balance).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
              </div>
              <div className={styles.balanceCardSub}>Kenyan Shilling</div>
              <button className={`btn btn-success ${styles.depositBtn}`} onClick={() => setShowDeposit(true)}>
                📱 Deposit via M-Pesa
              </button>
            </div>

            <div className={styles.walletStats}>
              <div className={styles.wStatCard}>
                <div className={styles.wStatIcon}>📥</div>
                <div>
                  <div className={styles.wStatLabel}>Total Deposited</div>
                  <div className={`${styles.wStatValue} text-blue`}>
                    KES {totalDeposited.toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              </div>
              <div className={styles.wStatCard}>
                <div className={styles.wStatIcon}>💰</div>
                <div>
                  <div className={styles.wStatLabel}>Deposits Made</div>
                  <div className={styles.wStatValue}>{deposits.length}</div>
                </div>
              </div>
              <div className={styles.wStatCard}>
                <div className={styles.wStatIcon}>📋</div>
                <div>
                  <div className={styles.wStatLabel}>Transactions</div>
                  <div className={styles.wStatValue}>{transactions.length}</div>
                </div>
              </div>

              <div className={styles.mpesaInfo}>
                <h4>How to Deposit</h4>
                <ol style={{ paddingLeft: '16px', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '2' }}>
                  <li>Click "Deposit via M-Pesa"</li>
                  <li>Enter your phone & amount</li>
                  <li>Receive STK push on your phone</li>
                  <li>Enter M-Pesa PIN</li>
                  <li>Balance updates instantly</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Transactions */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
              Transaction History
            </h3>
            {fetching ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div className="spinner" style={{ margin: '0 auto' }} />
              </div>
            ) : transactions.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>💳</div>
                <p>No transactions yet</p>
                <button className="btn btn-success" onClick={() => setShowDeposit(true)} style={{ marginTop: '16px' }}>
                  Make Your First Deposit
                </button>
              </div>
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Reference</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(tx => (
                    <tr key={tx.id}>
                      <td>
                        <span style={{ textTransform: 'capitalize' }}>
                          {tx.type === 'deposit' ? '📥 ' : tx.type === 'trade_win' ? '🏆 ' : tx.type === 'trade_loss' ? '📉 ' : ''}
                          {tx.type?.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        <span className={tx.amount > 0 ? 'text-green' : 'text-red'}>
                          {tx.amount > 0 ? '+' : ''}KES {Math.abs(tx.amount).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${tx.status === 'completed' ? 'badge-up' : tx.status === 'failed' ? 'badge-down' : ''}`}
                          style={tx.status === 'pending' ? { background: 'rgba(255,215,0,0.1)', color: 'var(--accent-yellow)', border: '1px solid rgba(255,215,0,0.3)', padding: '2px 8px', borderRadius: '20px', fontSize: '11px' } : {}}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="text-muted text-sm">{tx.mpesa_receipt || tx.reference || '—'}</td>
                      <td className="text-muted text-sm">
                        {new Date(tx.created_at).toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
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
