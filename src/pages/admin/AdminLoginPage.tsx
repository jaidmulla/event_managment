import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ADMIN_WORKSPACE, hasAdminEntryState } from '../../lib/adminRoutes';
import { useAuth } from '../../context/AuthContext';
import { isLocalPreviewAllowed } from '../../lib/firebase';
import { TRANCE_LOGO_URL } from '../../lib/mediaAssets';
import { GlassPanel } from '../../components/ui/GlassPanel';
import SpecularButton from '../../components/ui/SpecularButton';
import { IconAlert, IconArrowLeft, IconShield } from '../../components/icons/BrandIcons';

export const AdminLoginPage: React.FC = () => {
  const { user, loading, signIn, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const previewAllowed = isLocalPreviewAllowed();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The gesture controls discoverability only; Firebase still authenticates the user.
  if (!hasAdminEntryState(location.state)) return <Navigate to="/" replace />;
  if (loading) return <main role="status" className="container" style={{ paddingBlock: '2rem' }}>Loading workspace.</main>;
  if (user) return <Navigate to={ADMIN_WORKSPACE} replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      setSubmitting(true);
      await signIn(email, password);
      navigate(ADMIN_WORKSPACE, { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to sign in. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="aurora-canvas admin-login-shell"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div className="aurora-orb aurora-orb--peach" aria-hidden="true" />
      <div className="aurora-orb aurora-orb--ice" aria-hidden="true" />

      <div className="admin-login-panel" style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: 440 }}>
        <Link
          to="/" replace
          className="btn btn--ghost btn--sm"
          style={{ marginBottom: 16, paddingLeft: 4 }}
        >
          <IconArrowLeft size={16} />
          <span>Back to Website</span>
        </Link>

        <GlassPanel variant="strong" radius="xl" className="admin-login-card" style={{ padding: '32px 28px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
            <img
              src={TRANCE_LOGO_URL}
              alt="Trance Events and Management"
              style={{ height: 42, width: 'auto', borderRadius: 7, alignSelf: 'flex-start' }}
            />
            <span className="badge badge--orange" style={{ width: 'fit-content', marginTop: 4 }}>
              <IconShield size={14} />
              Admin Workspace
            </span>
            <h1 style={{ fontSize: '1.5rem', marginTop: 4 }}>Sign in to manage</h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Authorized team members only. Manage services, events, banners, and customer inquiries.
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="admin-banner-notice" style={{ marginBottom: 18 }}>
              <IconAlert size={18} style={{ color: 'var(--brand-accessible)', flexShrink: 0 }} />
              <div>
                {previewAllowed ? <><strong>Local preview mode active.</strong> Firebase is not configured. Use local preview credentials for UI testing only.</> : <><strong>Admin setup required.</strong> Configure Firebase Authentication and Firestore before signing in.</>}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="field">
              <label className="field__label" htmlFor="admin-email">
                Email address
              </label>
              <input
                id="admin-email"
                autoComplete="username"
                inputMode="email"
                type="email"
                required
                className="field__control"
                placeholder="admin@tranceevents.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="admin-password">
                Password
              </label>
              <input
                id="admin-password"
                autoComplete="current-password"
                type="password"
                required
                className="field__control"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <div className="field__error" role="alert">
                {error}
              </div>
            )}

            <SpecularButton
              type="submit"
              size="lg"
              radius={16}
              lineColor="#ce5411"
              style={{ width: '100%', marginTop: 4 }}
              disabled={submitting || (!isFirebaseConfigured && !previewAllowed)}
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </SpecularButton>
          </form>
        </GlassPanel>
      </div>
    </div>
  );
};
