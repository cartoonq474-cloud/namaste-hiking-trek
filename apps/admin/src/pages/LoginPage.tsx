import { FormEvent, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { formatApiError } from '../lib/errorFormat';

type AuthView = 'login' | 'forgot' | 'reset';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [view, setView] = useState<AuthView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(
        formatApiError(err, 'Unable to sign in right now. Please check your email and password and try again.').message
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleForgot(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message?: string; devResetToken?: string }>('/api/v1/admin/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
      });
      setNotice(
        res.data?.message ||
          'If an account exists with that email, password reset instructions have been prepared.'
      );
      if (res.data?.devResetToken) {
        setResetToken(res.data.devResetToken);
      }
      setView('reset');
    } catch (err) {
      setError(formatApiError(err, 'Could not start password reset. Please try again.').message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReset(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await apiRequest('/api/v1/admin/auth/reset-password', {
        method: 'POST',
        body: { token: resetToken.trim(), newPassword },
      });
      setNotice('Your password has been updated. Please sign in with your new password.');
      setPassword('');
      setResetToken('');
      setNewPassword('');
      setView('login');
    } catch (err) {
      setError(formatApiError(err, 'Could not reset password. Please check the reset code and try again.').message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div style={{ marginBottom: 24 }}>
          <div className="login-brand-lockup">
            <img
              src="/logo.png"
              alt="Namaste Hiking Trek Logo"
              className="login-brand-logo"
              width={48}
              height={48}
            />
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#059669', letterSpacing: '0.08em' }}>
                NAMASTE HIKING TREK
              </div>
              <h1 style={{ margin: '2px 0 0', fontSize: '1.45rem', color: '#071d36' }}>
                {view === 'login' ? 'Welcome back' : view === 'forgot' ? 'Reset password' : 'Choose new password'}
              </h1>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
            {view === 'login' && 'Sign in with your team account to manage trips, customer messages, and website updates.'}
            {view === 'forgot' && 'Enter your work email and we will help you securely reset your password.'}
            {view === 'reset' && 'Paste the reset code you received and pick a strong new password.'}
          </p>
        </div>

        {error && <div className="alert-error" role="alert">{error}</div>}
        {notice && <div className="alert-success" role="status">{notice}</div>}

        {view === 'login' && (
          <form onSubmit={handleLogin}>
            <div className="form-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@namastehikingtrek.com"
              />
            </div>
            <div className="form-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="password" style={{ marginBottom: 6 }}>Password</label>
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: '#059669', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', padding: '0 0 6px' }}
                  onClick={() => {
                    setError(null);
                    setNotice(null);
                    setView('forgot');
                  }}
                >
                  Forgot password?
                </button>
              </div>
              <div className="nht-pw-wrap">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="nht-pw-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '11px' }} disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}

        {view === 'forgot' && (
          <form onSubmit={handleForgot}>
            <div className="form-field">
              <label htmlFor="forgot-email">Work Email Address</label>
              <input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@namastehikingtrek.com"
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '11px' }} disabled={submitting}>
              {submitting ? 'Sending…' : 'Send Reset Code'}
            </button>
            <div style={{ textAlign: 'center', marginTop: 14 }}>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.84rem', cursor: 'pointer' }}
                onClick={() => {
                  setError(null);
                  setView('login');
                }}
              >
                ← Back to sign in
              </button>
            </div>
          </form>
        )}

        {view === 'reset' && (
          <form onSubmit={handleReset}>
            <div className="form-field">
              <label htmlFor="reset-token">Reset Code</label>
              <input
                id="reset-token"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Paste your reset code"
              />
            </div>
            <div className="form-field">
              <label htmlFor="new-password">New Password</label>
              <div className="nht-pw-wrap">
                <input
                  id="new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={12}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 12 characters with upper, lower & number"
                />
                <button
                  type="button"
                  className="nht-pw-toggle"
                  onClick={() => setShowNewPassword((v) => !v)}
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                >
                  {showNewPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '11px' }} disabled={submitting}>
              {submitting ? 'Updating…' : 'Update Password'}
            </button>
            <div style={{ textAlign: 'center', marginTop: 14 }}>
              <button
                type="button"
                style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.84rem', cursor: 'pointer' }}
                onClick={() => {
                  setError(null);
                  setView('login');
                }}
              >
                ← Back to sign in
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
