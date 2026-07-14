import React from 'react';

export default function OverlaySuccess({
  isOpen,
  type,
  medicineName,
  reason,
  countdown,
  isAutoloadEnabled,
  onBackToDashboard
}) {
  if (!isOpen) return null;

  const isApprove = type === 'approve';

  return (
    <div
      id={isApprove ? 'overlay-approval-success' : 'overlay-rejection-success'}
      className="overlay-container"
      style={{ display: 'flex', zIndex: 1500 }}
    >
      <div className="overlay-card">
        {isApprove ? (
          <>
            <div className="success-circle-icon bg-green-light text-green">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ width: '32px', height: '32px' }}>
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="overlay-card-title">Medicine Approved Successfully</h2>
            <p className="overlay-card-text">
              {medicineName} has been approved and published to the medicine catalog.
            </p>
          </>
        ) : (
          <>
            <div className="success-circle-icon bg-red-light text-red">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ width: '32px', height: '32px' }}>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <h2 className="overlay-card-title">Medicine Rejected</h2>
            
            <div className="rejection-reason-box">
              <div className="rejection-reason-label">Rejection reason</div>
              <p className="rejection-reason-desc">{reason}</p>
            </div>
          </>
        )}

        <p className="overlay-countdown">
          {isAutoloadEnabled 
            ? `Loading next medicine in ${countdown}s...` 
            : 'Auto-load next is disabled.'
          }
        </p>
        
        <button className="btn btn-outline-teal" onClick={onBackToDashboard}>
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
