import React, { useState, useEffect } from 'react';

export default function SettingsView({ user, onSaveSettings, onCancelSettings }) {
  if (!user) return null;

  const [theme, setTheme] = useState('light');
  const [lang, setLang] = useState('en');
  const [autoload, setAutoload] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyApproval, setNotifyApproval] = useState(true);
  const [notifyReport, setNotifyReport] = useState(true);
  const [notifyMaintenance, setNotifyMaintenance] = useState(false);
  const [requireApproval, setRequireApproval] = useState(true);
  const [priority, setPriority] = useState('medium');
  const [security2fa, setSecurity2fa] = useState(false);

  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  // Sync settings when component mounts
  useEffect(() => {
    const isDark = document.body.classList.contains('dark-theme');
    setTheme(isDark ? 'dark' : 'light');
    
    // Read autoload from localStorage if available
    const savedAutoload = localStorage.getItem('autoload_next');
    if (savedAutoload !== null) {
      setAutoload(savedAutoload === 'true');
    }
  }, []);

  const handleSave = () => {
    // Save theme class on body
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }

    // Save autoload state
    localStorage.setItem('autoload_next', autoload.toString());

    setStatusMsg({ type: 'success', text: 'Settings saved successfully!' });

    // Call prop callback
    if (onSaveSettings) {
      onSaveSettings({ theme, autoload });
    }

    setTimeout(() => {
      setStatusMsg({ type: '', text: '' });
      if (onCancelSettings) onCancelSettings(); // Go back to dashboard
    }, 1200);
  };

  const initials = user.name
    ? user.name.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase()
    : 'AD';

  return (
    <div id="view-settings" className="content-view">
      <h1 className="view-main-title">System Settings</h1>
      <p className="view-intro">Manage your account preferences, approval workflow settings, notifications, and security.</p>

      <div className="settings-grid">
        {/* LEFT COLUMN */}
        <div className="settings-column">
          {/* 1. Profile Settings */}
          <div className="settings-card">
            <h3 className="settings-card-title">Profile Settings</h3>
            <div className="profile-settings-wrapper">
              <div className="profile-avatar-container">
                <div className="profile-avatar" id="settings-avatar-initials">{initials}</div>
                <div className="profile-avatar-edit" title="Edit avatar">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '14px', height: '14px' }}>
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </div>
              </div>
              <div className="profile-info-grid">
                <div className="profile-info-item">
                  <span className="profile-info-label">Administrator Name</span>
                  <span className="profile-info-value" id="settings-admin-name">{user.name}</span>
                </div>
                <div className="profile-info-item">
                  <span className="profile-info-label">Email</span>
                  <span className="profile-info-value" id="settings-admin-email">{user.email}</span>
                </div>
                <div className="profile-info-item">
                  <span className="profile-info-label">Phone Number</span>
                  <span className="profile-info-value">+91 98765 43210</span>
                </div>
                <div className="profile-info-item">
                  <span className="profile-info-label">Department</span>
                  <span className="profile-info-value">Operations</span>
                </div>
              </div>
            </div>
            <div className="profile-buttons">
              <button type="button" className="btn btn-outline-dark btn-sm" onClick={(e) => e.preventDefault()}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '14px', height: '14px', marginRight: '6px' }}>
                  <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                Edit Profile
              </button>
              <button type="button" className="btn btn-outline-dark btn-sm" onClick={(e) => e.preventDefault()}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '14px', height: '14px', marginRight: '6px' }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Change Password
              </button>
            </div>
          </div>

          {/* 2. Notifications Settings */}
          <div className="settings-card">
            <h3 className="settings-card-title">Notifications</h3>
            
            <div className="settings-row">
              <div className="settings-row-left">
                <svg className="settings-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2-.9 2-2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                <div className="settings-row-text">
                  <span className="settings-row-title">Email notifications</span>
                  <span className="settings-row-desc">Receive important updates via email.</span>
                </div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={notifyEmail} onChange={(e) => setNotifyEmail(e.target.checked)} />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="settings-row">
              <div className="settings-row-left">
                <svg className="settings-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <div className="settings-row-text">
                  <span className="settings-row-title">Approval notifications</span>
                  <span className="settings-row-desc">Get notified for new approvals and rejections.</span>
                </div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={notifyApproval} onChange={(e) => setNotifyApproval(e.target.checked)} />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="settings-row">
              <div className="settings-row-left">
                <svg className="settings-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
                <div className="settings-row-text">
                  <span className="settings-row-title">Daily audit report</span>
                  <span className="settings-row-desc">Receive a daily summary of audit logs.</span>
                </div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={notifyReport} onChange={(e) => setNotifyReport(e.target.checked)} />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="settings-row">
              <div className="settings-row-left">
                <svg className="settings-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <div className="settings-row-text">
                  <span className="settings-row-title">System maintenance alerts</span>
                  <span className="settings-row-desc">Receive alerts about system maintenance.</span>
                </div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={notifyMaintenance} onChange={(e) => setNotifyMaintenance(e.target.checked)} />
                <span className="slider round"></span>
              </label>
            </div>
          </div>

          {/* 3. Appearance Settings */}
          <div className="settings-card">
            <h3 className="settings-card-title">Appearance</h3>
            
            <div className="settings-row">
              <div className="settings-row-left">
                <svg className="settings-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
                  <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                </svg>
                <div className="settings-row-text">
                  <span className="settings-row-title">Theme</span>
                  <span className="settings-row-desc">Choose your preferred theme.</span>
                </div>
              </div>
              <div className="settings-row-right">
                <select
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  style={{
                    padding: '0.35rem 1.75rem 0.35rem 1rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                    outline: 'none',
                    fontFamily: 'var(--font-family)',
                    fontSize: '0.85rem'
                  }}
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
            </div>

            <div className="settings-row">
              <div className="settings-row-left">
                <svg className="settings-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <div className="settings-row-text">
                  <span className="settings-row-title">Language</span>
                  <span className="settings-row-desc">Choose your preferred language.</span>
                </div>
              </div>
              <div className="settings-row-right">
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  style={{
                    padding: '0.35rem 1.75rem 0.35rem 1rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                    outline: 'none',
                    fontFamily: 'var(--font-family)',
                    fontSize: '0.85rem'
                  }}
                >
                  <option value="en">English</option>
                  <option value="es">Español</option>
                  <option value="hi">हिन्दी</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="settings-column">
          {/* 4. Approval Workflow */}
          <div className="settings-card">
            <h3 className="settings-card-title">Approval Workflow</h3>
            
            <div className="settings-row">
              <div className="settings-row-left">
                <svg className="settings-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3" />
                </svg>
                <div className="settings-row-text">
                  <span className="settings-row-title">Require approval before publishing medicines</span>
                  <span className="settings-row-desc">All medicines must be approved before they go live.</span>
                </div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={requireApproval} onChange={(e) => setRequireApproval(e.target.checked)} />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="settings-row">
              <div className="settings-row-left">
                <svg className="settings-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="4" y1="9" x2="20" y2="9" />
                  <line x1="4" y1="15" x2="20" y2="15" />
                  <line x1="10" y1="3" x2="8" y2="21" />
                  <line x1="16" y1="3" x2="14" y2="21" />
                </svg>
                <div className="settings-row-text">
                  <span className="settings-row-title">Default Approval Priority</span>
                  <span className="settings-row-desc">Set the default priority for new medicine submissions.</span>
                </div>
              </div>
              <div className="settings-row-right">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  style={{
                    padding: '0.35rem 1.75rem 0.35rem 1rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                    outline: 'none',
                    fontFamily: 'var(--font-family)',
                    fontSize: '0.85rem'
                  }}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="settings-row">
              <div className="settings-row-left">
                <svg className="settings-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                </svg>
                <div className="settings-row-text">
                  <span className="settings-row-title">Allow automatic loading of next medicine</span>
                  <span className="settings-row-desc">Automatically load the next medicine after approval/rejection.</span>
                </div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={autoload} onChange={(e) => setAutoload(e.target.checked)} />
                <span className="slider round"></span>
              </label>
            </div>
          </div>

          {/* 5. Security Settings */}
          <div className="settings-card">
            <h3 className="settings-card-title">Security</h3>
            
            <div className="settings-row">
              <div className="settings-row-left">
                <svg className="settings-row-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <div className="settings-row-text">
                  <span className="settings-row-title">Enable Two-Factor Authentication</span>
                  <span className="settings-row-desc">Add an extra layer of security to your account.</span>
                </div>
              </div>
              <label className="switch">
                <input type="checkbox" checked={security2fa} onChange={(e) => setSecurity2fa(e.target.checked)} />
                <span className="slider round"></span>
              </label>
            </div>

            <div className="settings-link-row" style={{ marginTop: '1rem' }} onClick={(e) => e.preventDefault()}>
              <div className="settings-link-row-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '18px', height: '18px', color: 'var(--primary)' }}>
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
                <div className="settings-row-text" style={{ marginLeft: '0.75rem' }}>
                  <span className="settings-row-title">Manage Sessions</span>
                  <span className="settings-row-desc">View and manage active sessions.</span>
                </div>
              </div>
              <svg className="settings-link-row-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px', color: '#94a3b8' }}>
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>

            <div className="settings-link-row" onClick={(e) => e.preventDefault()}>
              <div className="settings-link-row-left">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '18px', height: '18px', color: 'var(--primary)' }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                <div className="settings-row-text" style={{ marginLeft: '0.75rem' }}>
                  <span className="settings-row-title">Reset Password</span>
                  <span className="settings-row-desc">Reset your account password.</span>
                </div>
              </div>
              <svg className="settings-link-row-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px', color: '#94a3b8' }}>
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="settings-actions">
        {statusMsg.text && (
          <div className="upload-status-box success" style={{ marginRight: 'auto', display: 'block' }}>
            {statusMsg.text}
          </div>
        )}
        <button className="btn btn-outline-dark" onClick={onCancelSettings}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSave}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: '16px', height: '16px', marginRight: '6px' }}>
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
          </svg>
          Save Changes
        </button>
      </div>
    </div>
  );
}
