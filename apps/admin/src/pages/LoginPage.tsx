import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../lib/api';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to sign in right now. Please verify the API server is running.');
      }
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
              <h1 style={{ margin: '2px 0 0', fontSize: '1.45rem', color: '#071d36' }}>CMS Staff Sign In</h1>
            </div>
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748b' }}>
            Authenticated via secure HttpOnly server-side sessions.
          </p>
        </div>

        {error && <div className="alert-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@namastehikingtrek.com"
            />
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ width: '100%', padding: '11px 16px', marginTop: 6 }}
          >
            {submitting ? 'Signing in…' : 'Sign In to CMS'}
          </button>
        </form>
      </div>
    </div>
  );
}
