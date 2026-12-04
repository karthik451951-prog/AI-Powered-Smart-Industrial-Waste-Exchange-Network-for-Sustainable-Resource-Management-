import React, { useState, useEffect } from 'react';
import api from '../api';

const BuyerDashboard = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selectedListing, setSelectedListing] = useState(null);
  
  const [offerData, setOfferData] = useState({ quantity: '', offeredPrice: '', message: '' });

  useEffect(() => {
    fetchRecommendations();
    fetchRequests();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const res = await api.get('/listings/recommendations');
      setRecommendations(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await api.get('/requests/buyer');
      setRequests(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/requests', {
        listingId: selectedListing._id,
        ...offerData,
        matchScore: selectedListing.matchScore
      });
      alert('Request sent successfully!');
      setSelectedListing(null);
      setOfferData({ quantity: '', offeredPrice: '', message: '' });
      fetchRequests();
    } catch (error) {
      alert(error.response?.data?.message || 'Error sending request');
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>Buyer Dashboard - Smart Recommendations</h2>
      
      <div className="grid grid-cols-3">
        <div className="glass-panel" style={{ gridColumn: 'span 2' }}>
          <h3>Top Matches (Weighted Algorithm)</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Algorithm weights: 30% Type, 20% Quality, 20% Quantity, 20% Demand, 10% Location.
          </p>
          
          <div className="grid grid-cols-2">
            {recommendations.map(r => (
              <div key={r._id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{r.wasteType.toUpperCase()}</strong>
                  <span className="badge badge-success">Match: {r.matchScore?.toFixed(1)}%</span>
                </div>
                <p style={{ fontSize: '0.9rem', margin: '0.5rem 0' }}>Qty: {r.quantity}kg | Est. Price: ${r.estimatedPrice?.toFixed(2)}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>From: {r.generator?.organization} ({r.generator?.location})</p>
                
                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                  <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>Qlt: {r.qualityGrade}</span>
                  <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>AI Conf: {(r.aiConfidence * 100).toFixed(0)}%</span>
                </div>
                
                <button 
                  onClick={() => { setSelectedListing(r); setOfferData({ quantity: r.quantity, offeredPrice: r.estimatedPrice, message: '' }); }}
                  className="btn btn-secondary" 
                  style={{ width: '100%', marginTop: '1rem', padding: '6px' }}
                >
                  Propose Exchange
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel">
          {selectedListing ? (
            <div>
              <h3>Make an Offer</h3>
              <form onSubmit={handleSendRequest} style={{ marginTop: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Listing</label>
                  <input type="text" className="form-control" value={selectedListing.wasteType} disabled />
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity (kg)</label>
                  <input type="number" className="form-control" value={offerData.quantity} onChange={e => setOfferData({...offerData, quantity: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Offered Price ($)</label>
                  <input type="number" className="form-control" value={offerData.offeredPrice} onChange={e => setOfferData({...offerData, offeredPrice: e.target.value})} required step="0.01" />
                </div>
                <div className="form-group">
                  <label className="form-label">Message (Optional)</label>
                  <textarea className="form-control" rows="3" value={offerData.message} onChange={e => setOfferData({...offerData, message: e.target.value})}></textarea>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Send Request</button>
                  <button type="button" onClick={() => setSelectedListing(null)} className="btn btn-danger" style={{ padding: '0 1rem' }}>X</button>
                </div>
              </form>
            </div>
          ) : (
            <div>
              <h3>My Requests</h3>
              {requests.length === 0 ? <p>No requests sent yet.</p> : (
                <ul style={{ listStyle: 'none', padding: 0, marginTop: '1rem' }}>
                  {requests.map(r => (
                    <li key={r._id} style={{ borderBottom: '1px solid var(--border-color)', padding: '0.8rem 0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <strong>{r.listing?.wasteType}</strong>
                        <span className={`badge ${r.status === 'Pending' ? 'badge-warning' : (r.status === 'Accepted' ? 'badge-success' : 'badge-danger')}`}>
                          {r.status}
                        </span>
                      </div>
                      <p style={{ margin: '0.2rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Offer: ${r.offeredPrice} | Qty: {r.quantity}kg
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BuyerDashboard;
