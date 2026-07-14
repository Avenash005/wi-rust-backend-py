import React from 'react';

export default function DeniedView({ onLogout }) {
  return (
    <div id="view-denied" className="content-view">
      <div className="denied-card-wrapper">
        <div className="denied-card">
          <div className="lock-icon-box">
            <div className="lock-hexagon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '32px', height: '32px' }}>
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
          </div>
          <h1 className="denied-title">403</h1>
          <h2 className="denied-subtitle">Access Denied</h2>
          <p className="denied-text">Only administrators can access the medicine approval panel.</p>
          
          <button className="btn btn-primary btn-block" onClick={onLogout}>
            Back to Login
          </button>
          <a href="#" className="login-another-link" onClick={(e) => { e.preventDefault(); onLogout(); }}>
            Login as another user
          </a>
        </div>
      </div>
    </div>
  );
}
