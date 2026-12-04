import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const GeneratorDashboard = () => {
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchListings();
    fetchRequests();
  }, []);

  const fetchListings = async () => {
    try {
      const res = await api.get('/listings/my-listings');
      setListings(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await api.get('/requests/generator');
      setRequests(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleRequestAction = async (id, status) => {
    try {
      await api.put(`/requests/${id}`, { status });
      fetchRequests();
      fetchListings();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2>Generator Dashboard</h2>
        <Link to="/generator/create-listing" className="btn btn-primary">Create New Listing</Link>
      </div>

      <div className="grid grid-cols-2">
        <div className="glass-panel">
          <h3>My Active Listings</h3>
          {listings.length === 0 ? <p>No listings yet.</p> : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {listings.map(l => (
                <li key={l._id} style={{ borderBottom: '1px solid var(--border-color)', padding: '1rem 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{l.wasteType.toUpperCase()}</strong>
                    <span className="badge badge-info">{l.status}</span>
                  </div>
                  <p style={{ margin: '0.5rem 0', color: 'var(--text-muted)' }}>
                    Qty: {l.quantity}kg | Est. Price: ${l.estimatedPrice?.toFixed(2)}
                  </p>
                  <p style={{ margin: 0, fontSize: '0.9rem' }}>Quality: {l.qualityGrade} ({l.qualityScore}/100)</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass-panel">
          <h3>Exchange Requests</h3>
          {requests.length === 0 ? <p>No pending requests.</p> : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {requests.map(r => (
                <li key={r._id} style={{ borderBottom: '1px solid var(--border-color)', padding: '1rem 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>Offer: ${r.offeredPrice}</strong>
                    <span className={`badge ${r.status === 'Pending' ? 'badge-warning' : (r.status === 'Accepted' ? 'badge-success' : 'badge-danger')}`}>
                      {r.status}
                    </span>
                  </div>
                  <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    From: {r.buyer?.organization || 'Unknown'} | Qty: {r.quantity}kg
                  </p>
                  {r.status === 'Pending' && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                      <button onClick={() => handleRequestAction(r._id, 'Accepted')} className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.8rem' }}>Accept</button>
                      <button onClick={() => handleRequestAction(r._id, 'Rejected')} className="btn btn-danger" style={{ padding: '4px 8px', fontSize: '0.8rem' }}>Reject</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default GeneratorDashboard;
