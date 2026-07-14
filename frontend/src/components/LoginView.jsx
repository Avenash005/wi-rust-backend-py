import React, { useState } from 'react';

export default function LoginView({ onLogin, error, isLoading }) {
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
