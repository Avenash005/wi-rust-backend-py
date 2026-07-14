import React, { useEffect, useState, useRef } from 'react';

export default function LogsView({ initialQuery, onExportLogs }) {
  const [logs, setLogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const [actionFilter, setActionFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('30');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [limit] = useState(5);
  const [loading, setLoading] = useState(true);

  const debounceTimeout = useRef(null);

  // Sync initial query if redirected from header search
  useEffect(() => {
    if (initialQuery !== undefined) {
      setSearchQuery(initialQuery);
      setCurrentPage(1);
    }
  }, [initialQuery]);

  useEffect(() => {
    fetchLogs();
  }, [actionFilter, dateFilter, currentPage]);

  // Debounced search query
  useEffect(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    debounceTimeout.current = setTimeout(() => {
      setCurrentPage(1);
      fetchLogs();
    }, 300);

    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, [searchQuery]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const url = `/api/logs?query=${encodeURIComponent(searchQuery)}&action=${actionFilter}&dateRange=${dateFilter}&page=${currentPage}&limit=${limit}`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setLogs(data.logs);
        setTotalPages(data.pagination.totalPages);
        setCurrentPage(data.pagination.currentPage);
        setTotalItems(data.pagination.totalItems);
      }
    } catch (e) {
      console.error("Error fetching logs:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (onExportLogs) {
      onExportLogs(searchQuery, actionFilter, dateFilter);
    }
  };

  return (
    <div id="view-logs" className="content-view">
      <h1 className="view-main-title">Audit Logs</h1>
      <p className="view-intro">Track every medicine listing decision with searchable admin activity records.</p>

      {/* Search & Filter Card */}
      <div className="filter-card">
        <div className="filter-group-input">
          <input
            type="text"
            placeholder="Search logs or medicine name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="filter-group-select">
          <select value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setCurrentPage(1); }}>
            <option value="30">Last 30 days</option>
            <option value="7">Last 7 days</option>
            <option value="all">All time</option>
          </select>
        </div>
        <div className="filter-group-select">
          <select value={actionFilter} onChange={(e) => { setActionFilter(e.target.value); setCurrentPage(1); }}>
            <option value="all">All actions</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <button className="btn btn-primary px-lg" onClick={handleExport}>
          Export
        </button>
      </div>

      {/* Audit Logs Table */}
      <div className="table-wrapper">
        <table className="audit-table">
          <thead>
            <tr>
              <th>Log ID</th>
              <th>Admin ID</th>
              <th>Admin Name</th>
              <th>Medicine Name</th>
              <th>Action</th>
              <th>Rejection Reason</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="loading-state">Loading logs...</td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan="7" className="loading-state">No matching log records found.</td>
              </tr>
            ) : (
              logs.map((log) => {
                let badgeClass = 'badge-warning';
                if (log.action === 'Approved') badgeClass = 'badge-success';
                if (log.action === 'Rejected') badgeClass = 'badge-danger';

                return (
                  <tr key={log.id}>
                    <td>{log.id}</td>
                    <td>{log.adminId}</td>
                    <td>{log.adminName}</td>
                    <td>{log.medicineName}</td>
                    <td>
                      <span className={`badge ${badgeClass}`}>{log.action}</span>
                    </td>
                    <td>{log.rejectionReason}</td>
                    <td>{log.timestamp}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination-container">
        <button
          className="btn-pagination"
          disabled={currentPage <= 1 || loading}
          onClick={() => setCurrentPage(prev => prev - 1)}
        >
          Previous
        </button>
        <div className="pagination-pages">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
            <span
              key={pageNumber}
              className={`page-num ${pageNumber === currentPage ? 'active' : ''}`}
              onClick={() => setCurrentPage(pageNumber)}
            >
              {pageNumber}
            </span>
          ))}
        </div>
        <button
          className="btn-pagination"
          disabled={currentPage >= totalPages || totalPages === 0 || loading}
          onClick={() => setCurrentPage(prev => prev + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
