import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';
import QueueView from './components/QueueView';
import LogsView from './components/LogsView';
import UploadForm from './components/UploadForm';
import SettingsView from './components/SettingsView';
import DeniedView from './components/DeniedView';
import GoogleAccountSelector from './components/GoogleAccountSelector';

export default function App() {
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard-view');
  const [authChecked, setAuthChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  
  // Search state
  const [searchValue, setSearchValue] = useState('');
  const [logsQuery, setLogsQuery] = useState('');

  // Google SSO selector modal state
  const [isGoogleSelectorOpen, setIsGoogleSelectorOpen] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        
        // Redirect based on role authorization
        if (data.user.role !== 'Super Admin' && data.user.role !== 'Admin') {
          setCurrentView('denied-view');
        } else {
          setCurrentView(prev => prev === 'denied-view' ? 'dashboard-view' : prev);
        }
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error("Auth check error:", err);
      setUser(null);
    } finally {
      setAuthChecked(true);
    }
  };

  const handleLogin = async ({ email, password }) => {
    setLoading(true);
    setLoginError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();
      if (response.ok) {
        await checkAuth();
      } else {
        setLoginError(data.error || 'Login failed. Please check credentials.');
      }
    } catch (err) {
      console.error(err);
      setLoginError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async ({ email, name }) => {
    setLoading(true);
    setLoginError('');
    setIsGoogleSelectorOpen(false);
    try {
      const response = await fetch('/api/auth/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name })
      });

      const data = await response.json();
      if (response.ok) {
        await checkAuth();
      } else {
        setLoginError(data.error || 'Google login failed.');
      }
    } catch (err) {
      console.error(err);
      setLoginError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error(err);
    } finally {
      setUser(null);
      setSearchValue('');
      setLogsQuery('');
      setCurrentView('dashboard-view');
    }
  };

  const handleSearch = (value) => {
    setSearchValue(value);
    
    // Redirect to logs page and pre-fill search if typing in other views
    if (currentView !== 'logs-view' && value.trim().length > 2) {
      setCurrentView('logs-view');
      setLogsQuery(value);
    } else if (currentView === 'logs-view') {
      setLogsQuery(value);
    }
  };

  const handleExportLogs = async (query = '', action = 'all', dateRange = '30') => {
    try {
      const url = `/api/logs?query=${encodeURIComponent(query)}&action=${action}&dateRange=${dateRange}&page=1&limit=10000`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const logs = data.logs;
        if (logs.length === 0) {
          alert("No records to export.");
          return;
        }

        // Generate CSV
        const headers = ["Log ID", "Admin ID", "Admin Name", "Medicine Name", "Action", "Rejection Reason", "Timestamp"];
        const csvRows = [headers.join(",")];

        logs.forEach(log => {
          const row = [
            log.id,
            log.adminId,
            `"${log.adminName.replace(/"/g, '""')}"`,
            `"${log.medicineName.replace(/"/g, '""')}"`,
            log.action,
            `"${log.rejectionReason.replace(/"/g, '""')}"`,
            log.timestamp
          ];
          csvRows.push(row.join(","));
        });

        const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Netmeds_Audit_Logs_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (e) {
      console.error(e);
      alert("Error exporting logs.");
    }
  };

  const handleViewChange = (view) => {
    // Clear page search when moving away from logs-view
    if (view !== 'logs-view') {
      setSearchValue('');
      setLogsQuery('');
    }
    setCurrentView(view);
  };

  // Render view components
  const renderActiveView = () => {
    switch (currentView) {
      case 'dashboard-view':
        return (
          <DashboardView
            user={user}
            onViewChange={handleViewChange}
            onExportLogs={() => handleExportLogs(logsQuery)}
          />
        );
      case 'queue-view':
        return <QueueView onViewChange={handleViewChange} />;
      case 'logs-view':
        return (
          <LogsView
            initialQuery={logsQuery}
            onExportLogs={handleExportLogs}
          />
        );
      case 'upload-view':
        return <UploadForm onUploadSuccess={() => handleViewChange('dashboard-view')} />;
      case 'settings-view':
        return (
          <SettingsView
            user={user}
            onSaveSettings={() => {}}
            onCancelSettings={() => handleViewChange('dashboard-view')}
          />
        );
      case 'denied-view':
        return <DeniedView onLogout={handleLogout} />;
      default:
        return (
          <DashboardView
            user={user}
            onViewChange={handleViewChange}
            onExportLogs={() => handleExportLogs(logsQuery)}
          />
        );
    }
  };

  if (!authChecked) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        fontFamily: 'var(--font-family)',
        color: 'var(--primary)',
        fontSize: '1.25rem',
        fontWeight: '600'
      }}>
        Initializing Netmeds Admin System...
      </div>
    );
  }

  // Login view
  if (!user) {
    return (
      <>
        <LoginView
          onLogin={handleLogin}
          onGoogleClick={() => setIsGoogleSelectorOpen(true)}
          error={loginError}
          isLoading={loading}
        />
        <GoogleAccountSelector
          isOpen={isGoogleSelectorOpen}
          onClose={() => setIsGoogleSelectorOpen(false)}
          onSelect={handleGoogleLogin}
        />
      </>
    );
  }

  // Get human readable header title
  let headerTitle = 'Dashboard';
  if (currentView === 'queue-view') headerTitle = 'Approval Queue';
  if (currentView === 'logs-view') headerTitle = 'Audit Logs';
  if (currentView === 'upload-view') headerTitle = 'Medicine Upload';
  if (currentView === 'settings-view') headerTitle = 'Settings';
  if (currentView === 'denied-view') headerTitle = 'Access Denied';

  return (
    <div id="app-wrapper" className="app-layout">
      <Sidebar
        user={user}
        currentView={currentView}
        onViewChange={handleViewChange}
        onLogout={handleLogout}
      />
      <div className="app-body">
        <Header
          pageTitle={headerTitle}
          searchValue={searchValue}
          onSearchChange={handleSearch}
          user={user}
        />
        <main className="content-container">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}
