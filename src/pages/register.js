import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Cookies from 'js-cookie';
import { register } from '../lib/api';
import { useAuth } from '../lib/auth';
import styles from '../styles/Auth.module.css';

export default function Register() {
  const router = useRouter();
  const { fetchUser } = useAuth();
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');

    setLoading(true);
    try {
      const res = await register({ full_name: form.full_name, email: form.email, phone: form.phone, password: form.password });
      Cookies.set('token', res.data.token, { expires: 7 });
      await fetchUser();
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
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
          <h2 className={styles.authTitle}>Create Account</h2>
          <p className={styles.authSub}>Join thousands of binary traders</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="full_name"
                className="form-input"
                placeholder="John Doe"
                value={form.full_name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="john@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone (M-Pesa)</label>
              <input
                type="tel"
                name="phone"
                className="form-input"
                placeholder="0712345678"
                value={form.phone}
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
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                className="form-input"
                placeholder="Repeat password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="btn btn-success btn-full" disabled={loading}>
              {loading ? <><span className="spinner" /> Creating Account...</> : 'Create Account →'}
            </button>
          </form>

          <div className={styles.authFooter}>
            Already have an account?{' '}
            <Link href="/login" className={styles.authLink}>Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
