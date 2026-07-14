import React, { useState } from 'react';

export default function UploadForm({ onUploadSuccess }) {
  const [name, setName] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [category, setCategory] = useState('');
  const [dosage, setDosage] = useState('');
  const [price, setPrice] = useState('');
  const [licenceNumber, setLicenceNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [description, setDescription] = useState('');
  
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.strip || name.trim() === '') {
      setStatus({ type: 'error', message: 'Medicine name is required.' });
      return;
    }

    setSubmitting(true);
    setStatus({ type: '', message: '' });

    try {
      const response = await fetch('/api/medicines/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          manufacturer,
          category,
          dosage,
          price,
          licenceNumber,
          expiryDate,
          description
        })
      });

      const data = await response.json();

      if (response.ok) {
        setStatus({
          type: 'success',
          message: 'Medicine submitted successfully! Count updated in approval queue.'
        });
        // Reset form
        setName('');
        setManufacturer('');
        setCategory('');
        setDosage('');
        setPrice('');
        setLicenceNumber('');
        setExpiryDate('');
        setDescription('');
        
        if (onUploadSuccess) onUploadSuccess();
      } else {
        setStatus({
          type: 'error',
          message: data.error || 'Failed to submit medicine.'
        });
      }
    } catch (err) {
      console.error(err);
      setStatus({ type: 'error', message: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setName('');
    setManufacturer('');
    setCategory('');
    setDosage('');
    setPrice('');
    setLicenceNumber('');
    setExpiryDate('');
    setDescription('');
    setStatus({ type: '', message: '' });
  };

  return (
    <div id="view-upload" className="content-view">
      <h1 className="view-main-title">Medicine Upload Form</h1>
      <p className="view-intro">Fill all the details in this form to submit a new medicine to the approval queue.</p>

      <div className="upload-form-card">
        <form id="upload-medicine-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group col-6">
              <label htmlFor="up-med-name">Medicine Name *</label>
              <input
                type="text"
                id="up-med-name"
                placeholder="e.g. Paracetamol 500mg Tablet"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group col-6">
              <label htmlFor="up-med-manufacturer">Manufacturer *</label>
              <input
                type="text"
                id="up-med-manufacturer"
                placeholder="e.g. MedCare Laboratories"
                required
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group col-6">
              <label htmlFor="up-med-category">Category *</label>
              <input
                type="text"
                id="up-med-category"
                placeholder="e.g. Pain Relief / Fever"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
            <div className="form-group col-6">
              <label htmlFor="up-med-dosage">Dosage *</label>
              <input
                type="text"
                id="up-med-dosage"
                placeholder="e.g. 500mg tablet"
                required
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group col-4">
              <label htmlFor="up-med-price">Price (Display Text) *</label>
              <input
                type="text"
                id="up-med-price"
                placeholder="e.g. Rs. 28.00"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="form-group col-4">
              <label htmlFor="up-med-licence">Licence Number *</label>
              <input
                type="text"
                id="up-med-licence"
                placeholder="e.g. PCM-24-A118"
                required
                value={licenceNumber}
                onChange={(e) => setLicenceNumber(e.target.value)}
              />
            </div>
            <div className="form-group col-4">
              <label htmlFor="up-med-expiry">Expiry Date *</label>
              <input
                type="date"
                id="up-med-expiry"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="up-med-description">Description *</label>
            <textarea
              id="up-med-description"
              rows="4"
              placeholder="Enter clinical details, dosage instructions, and verification details..."
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          {status.message && (
            <div className={`upload-status-box ${status.type}`}>
              {status.message}
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn btn-outline-dark" onClick={handleReset}>
              Reset Details
            </button>
            <button type="submit" className="btn btn-primary" id="btn-submit-upload" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit to Approval Queue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
