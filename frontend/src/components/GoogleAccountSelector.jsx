import React, { useState } from 'react';

export default function GoogleAccountSelector({ isOpen, onClose, onSelect }) {
  if (!isOpen) return null;

  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');

  const preconfiguredAccounts = [
    { email: 'sai.pragadesh@netmeds.com', name: 'Sai Pragadesh', role: 'Super Admin' },
    { email: 'admin@netmeds.com', name: 'Avenash', role: 'Admin' },
    { email: 'jeeva@netmeds.com', name: 'Jeeva Niteesh', role: 'Admin' },
    { email: 'visitor@netmeds.com', name: 'Visitor User', role: 'Visitor' }
  ];

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customEmail || !customName) return;
    onSelect({ email: customEmail, name: customName });
  };

  return (
    <div className="modal-wrapper" style={{ display: 'block', zIndex: 2000 }}>
      <div className="modal-backdrop" onClick={onClose}></div>
      <div className="modal-dialog" style={{ maxWidth: '480px', marginTop: '10%' }}>
        <div className="modal-header">
          <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Choose a Google Account
          </h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        
        <div className="modal-body" style={{ maxHeight: '450px', overflowY: 'auto' }}>
          <p className="modal-desc" style={{ marginBottom: '1.25rem' }}>
            To simulate Google Single Sign-On (SSO), select one of the pre-configured database identities or enter a custom account.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1.5rem' }}>
            {preconfiguredAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => onSelect({ email: account.email, name: account.name })}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'white',
                  textAlign: 'left',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                className="google-account-btn"
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '600',
                  fontSize: '0.9rem'
                }}>
                  {account.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--secondary)' }}>{account.name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{account.email}</div>
                </div>
                <span className="badge" style={{
                  backgroundColor: account.role === 'Visitor' ? 'var(--red-light)' : 'var(--green-light)',
                  color: account.role === 'Visitor' ? 'var(--red-text)' : 'var(--green-text)',
                  fontSize: '0.7rem'
                }}>
                  {account.role}
                </span>
              </button>
            ))}
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
            <h4 style={{ fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.75rem', color: 'var(--secondary)' }}>
              Use another account
            </h4>
            <form onSubmit={handleCustomSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="form-group" style={{ marginBottom: '8px' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: '500' }}>Google Name</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: '8px' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: '500' }}>Google Email</label>
                <input
                  type="email"
                  placeholder="e.g. john.doe@gmail.com"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-block" style={{ padding: '8px' }}>
                Connect Custom Google Account
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
