import React, { useState, useEffect } from 'react';
import api from '../api';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const SustainabilityDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/transactions/sustainability');
      setData(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  if (!data) return <div style={{ textAlign: 'center', padding: '4rem' }}>Loading Sustainability Data...</div>;

  const categories = Object.keys(data.categories || {});
  const quantities = Object.values(data.categories || {});

  const pieData = {
    labels: categories,
    datasets: [
      {
        data: quantities,
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
          'rgba(153, 102, 255, 0.7)',
          'rgba(255, 159, 64, 0.7)',
        ],
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
      },
    ],
  };

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Impact & Sustainability</h2>
        <p style={{ color: 'var(--text-muted)' }}>Tracking our collective environmental contribution.</p>
      </div>
      
      <div className="grid grid-cols-3" style={{ marginBottom: '2rem' }}>
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Total Waste Exchanged</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{data.totalWasteExchanged} <span style={{ fontSize: '1rem' }}>kg</span></p>
        </div>
        
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Est. CO₂ Diverted</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--secondary-color)' }}>{data.estimatedCo2Saved} <span style={{ fontSize: '1rem' }}>kg</span></p>
        </div>
        
        <div className="glass-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Successful Exchanges</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--warning-color)' }}>{data.totalTransactions}</p>
        </div>
      </div>

      <div className="grid grid-cols-2">
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ marginBottom: '1rem' }}>Material Breakdown</h3>
          <div style={{ width: '300px', height: '300px' }}>
            {categories.length > 0 ? (
              <Pie data={pieData} options={{ color: 'white', plugins: { legend: { labels: { color: 'white' } } } }} />
            ) : (
              <p>No data available yet.</p>
            )}
          </div>
        </div>
        
        <div className="glass-panel">
          <h3 style={{ marginBottom: '1rem' }}>Methodology</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Our sustainability tracking calculates the positive environmental impact based on the materials diverted from landfills and repurposed through our exchange network.
          </p>
          <ul style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginLeft: '1.5rem', lineHeight: '1.8' }}>
            <li>Real-time tracking of completed transactions.</li>
            <li>Category-specific conversion factors used for CO₂ estimations.</li>
            <li>Metrics designed for transparent sustainability reporting and academic evaluation.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SustainabilityDashboard;
