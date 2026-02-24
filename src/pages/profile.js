import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import DepositModal from '../components/DepositModal';
import { useAuth } from '../lib/auth';
import api from '../lib/api';

export default function Profile() {
  const router = useRouter();
  const { user, balance, loading, fetchUser, refreshBalance, logout } = useAuth();
  const [showDeposit, setShowDeposit] = useState(false);
  const [form, setForm] = useState({ full_name: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (user) setForm({ full_name: user.full_name || '', phone: user.phone || '' });
  }, [user, loading, router]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await api.put('/api/auth/profile', form);
      await fetchUser();
      setMsg('Profile updated successfully!');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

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
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, marginBottom: '24px' }}>
            Profile
          </h1>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', maxWidth: '800px' }}>
            {/* Avatar & Info */}
            <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{
                width: '80px', height: '80px', margin: '0 auto 16px',
                background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-green))',
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 700, color: '#fff'
              }}>
                {initials}
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '4px' }}>
                {user.full_name}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>{user.email}</p>

              <div style={{ background: 'var(--bg-secondary)', borderRadius: '10px', padding: '16px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Balance</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-green)', fontWeight: 600 }}>
                    KES {Number(balance).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Member Since</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {user.created_at ? new Date(user.created_at).toLocaleDateString('en-KE', { month: 'long', year: 'numeric' }) : 'N/A'}
                  </span>
                </div>
              </div>

              <button className="btn btn-success btn-full" style={{ marginTop: '16px' }} onClick={() => setShowDeposit(true)}>
                📱 Deposit
              </button>
            </div>

            {/* Edit Form */}
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>
                Edit Profile
              </h3>

              {msg && (
                <div className={`alert ${msg.includes('success') ? 'alert-success' : 'alert-error'}`}>
                  {msg}
                </div>
              )}

              <form onSubmit={handleSave}>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={user.email}
                    disabled
                    style={{ opacity: 0.5 }}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.full_name}
                    onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone (M-Pesa)</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="0712345678"
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
                  {saving ? <><span className="spinner" /> Saving...</> : 'Save Changes'}
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
      {showDeposit && <DepositModal onClose={() => setShowDeposit(false)} onSuccess={refreshBalance} />}
    </>
  );
}
