import React, { useState } from 'react';

export default function LoginView({ onLogin, onGoogleClick, error, isLoading }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    onLogin({ email, password });
  };

  return (
    <div id="login-view" className="view-container split-screen">
      <div className="split-left">
        <div className="login-card-wrapper">
          <div className="brand-logo-container">
            <div className="netmeds-logo">netmeds</div>
            <div className="brand-subtitle">Medicine Approval</div>
          </div>

          <div className="login-card">
            <span className="portal-badge">ADMIN PORTAL</span>
            <h1 className="login-title">Medicine Approval System</h1>
            <p className="login-subtitle">Review and approve medicine listings with a secure admin workflow.</p>

            <form id="login-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  type="email"
                  id="username"
                  placeholder="saipragadesh@netmeds.com"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  placeholder="************"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && <div id="login-error" className="error-text">{error}</div>}

              <button
                type="submit"
                className="btn btn-primary btn-block"
                id="login-btn"
                disabled={isLoading}
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', margin: '16px 0', color: '#94a3b8', fontSize: '0.8rem' }}>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
                <span style={{ padding: '0 8px' }}>or</span>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }}></div>
              </div>

              <button
                type="button"
                className="btn btn-block"
                onClick={onGoogleClick}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'white',
                  color: 'var(--secondary)',
                  fontWeight: '600'
                }}
                className="google-login-button"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                </svg>
                Sign in with Google
              </button>
            </form>

            <a href="#" className="forgot-password" onClick={(e) => e.preventDefault()}>Forgot Password?</a>
          </div>
        </div>
      </div>
      
      <div className="split-right">
        <div className="right-content-wrapper">
          <div className="illustration-box">
            <div className="listing-bubble">
              <div className="listing-header">
                <span className="header-dot"></span>
                Medicine listing
              </div>
              <div className="listing-body">
                <div className="line check-line">
                  <span className="circle-check"></span>
                  <span className="skeleton skeleton-short"></span>
                </div>
                <div className="line gray-line">
                  <span className="circle-gray"></span>
                  <span className="skeleton skeleton-medium"></span>
                </div>
                <div className="line toggle-line">
                  <span className="skeleton skeleton-short"></span>
                  <span className="toggle-pill active"></span>
                </div>
              </div>
            </div>
            
            <div className="rx-bottle-pill">
              <div className="rx-text">Rx</div>
            </div>
          </div>

          <h2 className="promo-title">Fast, compliant medicine listing review</h2>
          <p className="promo-text">Built for healthcare operations teams handling high-volume approval queues.</p>
        </div>
      </div>
    </div>
  );
}
