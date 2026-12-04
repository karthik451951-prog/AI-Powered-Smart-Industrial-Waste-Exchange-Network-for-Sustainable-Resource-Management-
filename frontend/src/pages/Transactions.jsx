import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/transactions');
      setTransactions(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '2rem' }}>My Transactions</h2>
      
      <div className="glass-panel">
        {transactions.length === 0 ? <p>No completed transactions yet.</p> : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: '12px' }}>Date</th>
                <th style={{ padding: '12px' }}>Waste Type</th>
                <th style={{ padding: '12px' }}>Quantity (kg)</th>
                <th style={{ padding: '12px' }}>Final Price</th>
                <th style={{ padding: '12px' }}>{user?.role === 'generator' ? 'Buyer' : 'Generator'}</th>
                <th style={{ padding: '12px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(t => (
                <tr key={t._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px' }}>{new Date(t.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: '12px', textTransform: 'capitalize' }}>{t.wasteType}</td>
                  <td style={{ padding: '12px' }}>{t.quantity}</td>
                  <td style={{ padding: '12px', color: 'var(--secondary-color)', fontWeight: 'bold' }}>${t.offeredPrice.toFixed(2)}</td>
                  <td style={{ padding: '12px' }}>
                    {user?.role === 'generator' ? t.buyer.organization : t.generator.organization}
                  </td>
                  <td style={{ padding: '12px' }}>
                    <span className="badge badge-success">{t.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Transactions;
