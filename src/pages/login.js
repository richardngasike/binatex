import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { login } from '../lib/api';
import { useAuth } from '../lib/auth';
import styles from '../styles/Auth.module.css';

export default function Login() {
  const router = useRouter();
  const { fetchUser } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(form);
      Cookies.set('token', res.data.token, { expires: 7 });
      await fetchUser();
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authBg} />
      <div className={styles.authContainer}>
        <div className={styles.authCard}>
          <div className={styles.authLogo}>
            <div className={styles.authLogoIcon}>B</div>
            <span className={styles.authLogoText}>BINATEX</span>
          </div>
          <h2 className={styles.authTitle}>Welcome Back</h2>
          <p className={styles.authSub}>Sign in to your trading account</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="trader@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                className="form-input"
                placeholder="Your password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? <><span className="spinner" /> Signing In...</> : 'Sign In →'}
            </button>
          </form>

          <div className={styles.authFooter}>
            Don't have an account?{' '}
            <Link href="/register" className={styles.authLink}>Create Account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
