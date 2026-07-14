import React, { useEffect, useState } from 'react';

export default function DashboardView({ user, onViewChange, onExportLogs }) {
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    pendingToday: 0,
    approvedToday: 0,
    rejectedToday: 0
  });
  const [activities, setActivities] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchActivity();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/dashboard/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error("Error fetching stats:", e);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchActivity = async () => {
    try {
      const res = await fetch('/api/dashboard/activity');
      if (res.ok) {
        const data = await res.json();
        setActivities(data);
      }
    } catch (e) {
      console.error("Error fetching activity:", e);
    } finally {
      setLoadingActivity(false);
    }
  };

  const welcomeName = user && user.name ? user.name.split(' ')[0] : 'Admin';

  return (
    <div id="view-dashboard" className="content-view">
      <h1 className="view-welcome">Welcome back, {welcomeName}</h1>
      <p className="view-intro">Here is today's medicine approval workload and review activity.</p>

      {/* METRICS GRID */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon-box bg-teal-light text-teal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '20px', height: '20px' }}>
                <path d="M12 5v14M5 12h14" />
              </svg>
            </div>
            <span className="metric-today text-teal">
              +{stats.pendingToday} today
            </span>
          </div>
          <div className="metric-value">{stats.pending}</div>
          <div className="metric-label">Pending Medicines</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon-box bg-green-light text-green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '20px', height: '20px' }}>
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3" />
              </svg>
            </div>
            <span className="metric-today text-green">
              +{stats.approvedToday} today
            </span>
          </div>
          <div className="metric-value">{stats.approved}</div>
          <div className="metric-label">Approved Medicines</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <div className="metric-icon-box bg-red-light text-red">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '20px', height: '20px' }}>
                <path d="M18 12H6" />
              </svg>
            </div>
            <span className="metric-today text-red">
              {stats.rejectedToday >= 0 ? '+' : ''}{stats.rejectedToday} today
            </span>
          </div>
          <div className="metric-value">{stats.rejected}</div>
          <div className="metric-label">Rejected Medicines</div>
        </div>
      </div>

      {/* TWO COLUMN DETAILS */}
      <div className="dashboard-columns">
        <div className="dashboard-card card-recent-activity">
          <h3 className="card-title">Recent Activity</h3>
          <div className="activity-list">
            {loadingActivity ? (
              <div className="loading-state">Loading recent activity...</div>
            ) : activities.length === 0 ? (
              <div className="loading-state">No recent activity.</div>
            ) : (
              activities.map((act) => {
                let badgeClass = 'badge-warning';
                if (act.status === 'Approved') badgeClass = 'badge-success';
                if (act.status === 'Rejected') badgeClass = 'badge-danger';

                return (
                  <div key={act.id} className="activity-item">
                    <div className="activity-left">
                      <span className="activity-id">{act.id}</span>
                      <span className="activity-name">{act.name}</span>
                    </div>
                    <div className="activity-right">
                      <span className={`badge ${badgeClass}`}>{act.status}</span>
                      <span className="activity-time">{act.timeAgo}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="dashboard-card card-quick-actions">
          <h3 className="card-title">Quick Actions</h3>
          <div className="quick-actions-btns">
            <button className="btn btn-primary btn-block" onClick={() => onViewChange('queue-view')}>
              Open Approval Queue
            </button>
            <button className="btn btn-outline-teal btn-block" onClick={() => onViewChange('logs-view')}>
              View Audit Logs
            </button>
            <button className="btn btn-outline-dark btn-block" onClick={onExportLogs}>
              Export Review Report
            </button>
          </div>
          <p className="quick-actions-tip">Next medicine auto-load is enabled for faster review sessions.</p>
        </div>
      </div>
    </div>
  );
}
