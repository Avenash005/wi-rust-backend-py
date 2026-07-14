import React from 'react';

export default function Header({ pageTitle, searchValue, onSearchChange, user }) {
  if (!user) return null;

  const initials = user.name
    ? user.name.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase()
    : 'AD';

  return (
    <header className="app-header">
      <h2 className="header-title" id="page-header-title">{pageTitle}</h2>
      
      <div className="header-actions">
        <div className="search-container">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            id="global-search"
            placeholder="Search medicines, logs, admins"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        
        <div className="profile-container">
          <div className="notification-badge-placeholder"></div>
          <div className="profile-badge">{initials}</div>
          <div className="profile-details">
            <div className="profile-name">{user.name}</div>
            <div className="profile-role">{user.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
