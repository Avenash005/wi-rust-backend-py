import React, { useEffect, useState, useRef } from 'react';
import ModalRejection from './ModalRejection';
import OverlaySuccess from './OverlaySuccess';

export default function QueueView({ onViewChange }) {
  const [activeMedicine, setActiveMedicine] = useState(null);
  const [progress, setProgress] = useState({ reviewed: 0, total: 128 });
  const [autoLoadNext, setAutoLoadNext] = useState(true);
  const [loading, setLoading] = useState(true);

  // Modal / Overlay States
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [overlay, setOverlay] = useState({
    isOpen: false,
    type: 'approve', // 'approve' | 'reject'
    reason: '',
    countdown: 3
  });

  const timerRef = useRef(null);

  useEffect(() => {
    // Load autoload preference
    const saved = localStorage.getItem('autoload_next');
    if (saved !== null) {
      setAutoLoadNext(saved === 'true');
    }
    loadQueue();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const loadQueue = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/medicines/queue');
      if (response.ok) {
        const data = await response.json();
        setActiveMedicine(data.medicine);
        if (data.progress) {
          setProgress(data.progress);
        }
      }
    } catch (e) {
      console.error("Error loading queue:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!activeMedicine) return;

    try {
      const response = await fetch(`/api/medicines/${activeMedicine.id}/approve`, {
        method: 'POST'
      });

      if (response.ok) {
        triggerSuccessOverlay('approve', '-');
      } else {
        alert("Failed to approve medicine. Please try again.");
      }
    } catch (err) {
      console.error("Approve request error:", err);
    }
  };

  const handleRejectSubmit = async (reason) => {
    if (!activeMedicine) return;

    try {
      const response = await fetch(`/api/medicines/${activeMedicine.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });

      if (response.ok) {
        setIsRejectModalOpen(false);
        triggerSuccessOverlay('reject', reason);
      } else {
        alert("Failed to reject medicine. Please try again.");
      }
    } catch (err) {
      console.error("Reject request error:", err);
    }
  };

  const triggerSuccessOverlay = (type, reason) => {
    setOverlay({
      isOpen: true,
      type,
      reason,
      countdown: 3
    });

    if (!autoLoadNext) {
      return;
    }

    let count = 3;
    timerRef.current = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setOverlay(prev => ({ ...prev, isOpen: false }));
        loadQueue();
      } else {
        setOverlay(prev => ({ ...prev, countdown: count }));
      }
    }, 1000);
  };

  const handleCancelAutoload = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setOverlay(prev => ({ ...prev, isOpen: false }));
    onViewChange('dashboard-view');
  };

  const handleToggleAutoload = (checked) => {
    setAutoLoadNext(checked);
    localStorage.setItem('autoload_next', checked.toString());
  };

  const percent = progress.total > 0 ? Math.min(100, (progress.reviewed / progress.total) * 100) : 0;

  return (
    <div id="view-queue" className="content-view">
      <div className="queue-header-container">
        <div>
          <h1 className="view-main-title">Medicine Approval Queue</h1>
          <p className="view-intro">Review listing details, approve compliant medicines, or reject with reason.</p>
        </div>
        <div className="progress-widget">
          <div className="progress-details">
            <span className="progress-label">Queue progress</span>
            <span className="progress-count" id="queue-progress-text">
              {progress.reviewed} / {progress.total} reviewed
            </span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" id="queue-progress-bar" style={{ width: `${percent}%` }}></div>
          </div>
        </div>
      </div>

      {loading && !overlay.isOpen ? (
        <div className="loading-state" style={{ padding: '3rem' }}>Loading next pending listing...</div>
      ) : activeMedicine ? (
        /* Medicine Detail Card */
        <div className="queue-card" id="medicine-card">
          {/* Left Side illustration */}
          <div className="queue-card-left">
            <div className="rx-badge-container">
              <div className="rx-large-badge">Rx</div>
            </div>
          </div>
          {/* Right Side fields */}
          <div className="queue-card-right">
            <div className="queue-card-header">
              <h2 className="medicine-name-title" id="med-name">{activeMedicine.name}</h2>
              <span className="badge badge-warning" id="med-status">PENDING REVIEW</span>
            </div>

            <div className="med-details-grid">
              <div className="detail-item">
                <span className="detail-label">Manufacturer</span>
                <span className="detail-value">{activeMedicine.manufacturer}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Category</span>
                <span className="detail-value">{activeMedicine.category}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Dosage</span>
                <span className="detail-value">{activeMedicine.dosage}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Price</span>
                <span className="detail-value">{activeMedicine.price}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Licence number</span>
                <span className="detail-value">{activeMedicine.licenceNumber}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Expiry date</span>
                <span className="detail-value">{activeMedicine.expiryDate}</span>
              </div>
            </div>

            <div className="med-description-container">
              <span className="detail-label">Description</span>
              <p className="description-text">{activeMedicine.description}</p>
            </div>

            <div className="queue-actions-footer">
              <button className="btn btn-success" onClick={handleApprove}>
                Approve Medicine
              </button>
              <button className="btn btn-danger" onClick={() => setIsRejectModalOpen(true)}>
                Reject Medicine
              </button>
              
              <div className="auto-load-container">
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={autoLoadNext}
                    onChange={(e) => handleToggleAutoload(e.target.checked)}
                  />
                  <span className="slider round"></span>
                </label>
                <span className="auto-load-text">Auto-load next</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Empty queue container */
        <div className="empty-queue-card" id="empty-queue-card">
          <div className="empty-icon-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ width: '36px', height: '36px' }}>
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <line x1="9" y1="9" x2="15" y2="9" />
              <line x1="9" y1="13" x2="15" y2="13" />
              <line x1="9" y1="17" x2="13" y2="17" />
            </svg>
          </div>
          <h2 className="empty-title">No Pending Medicine Listings</h2>
          <p className="empty-subtitle">All medicine listings have been reviewed. New submissions will appear here automatically when available.</p>
          <button className="btn btn-primary" onClick={() => onViewChange('dashboard-view')}>
            Back to Dashboard
          </button>
        </div>
      )}

      {/* Rejection modal popover */}
      <ModalRejection
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        onSubmit={handleRejectSubmit}
      />

      {/* Countdown overlay success screens */}
      <OverlaySuccess
        isOpen={overlay.isOpen}
        type={overlay.type}
        medicineName={activeMedicine ? activeMedicine.name : ''}
        reason={overlay.reason}
        countdown={overlay.countdown}
        isAutoloadEnabled={autoLoadNext}
        onBackToDashboard={handleCancelAutoload}
      />
    </div>
  );
}
