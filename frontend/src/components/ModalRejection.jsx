import React, { useState, useEffect } from 'react';

export default function ModalRejection({ isOpen, onClose, onSubmit }) {
  if (!isOpen) return null;

  const [selectedReason, setSelectedReason] = useState('');
  const [customReason, setCustomReason] = useState('');

  const standardReasons = [
    { value: "Manufacturer license number is missing from the submitted listing details.", label: "Missing license details" },
    { value: "Medicine expiry date is mismatching or expired.", label: "Expiry date mismatch" },
    { value: "Incorrect category mapping or dosage specifications.", label: "Category/dosage mismatch" },
    { value: "Improper clinical description or labeling requirements.", label: "Improper labeling" }
  ];

  // Sync selected dropdown reason to custom input
  const handleSelectChange = (e) => {
    const val = e.target.value;
    setSelectedReason(val);
    setCustomReason(val);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalReason = customReason.trim() || selectedReason;
    if (!finalReason) {
      alert("Please provide a rejection reason.");
      return;
    }
    onSubmit(finalReason);
  };

  return (
    <div id="modal-rejection" className="modal-wrapper" style={{ display: 'block' }}>
      <div className="modal-backdrop" onClick={onClose}></div>
      <div className="modal-dialog">
        <div className="modal-header">
          <h3 className="modal-title">Enter Rejection Reason</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <form id="rejection-reason-form" onSubmit={handleSubmit}>
          <div className="modal-body">
            <p className="modal-desc">Please select or type the exact reason for rejecting this medicine listing.</p>
            
            <div className="form-group">
              <label htmlFor="reject-select-reason">Common Reasons</label>
              <select id="reject-select-reason" value={selectedReason} onChange={handleSelectChange}>
                <option value="">-- Choose a standard reason or write custom --</option>
                {standardReasons.map((item) => (
                  <option key={item.label} value={item.value}>{item.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="reject-custom-reason">Custom Reason *</label>
              <textarea
                id="reject-custom-reason"
                rows="3"
                placeholder="Type custom rejection explanation..."
                required
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
              ></textarea>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-outline-dark" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-danger" id="btn-modal-confirm-reject">Confirm Rejection</button>
          </div>
        </form>
      </div>
    </div>
  );
}
