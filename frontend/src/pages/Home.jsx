import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div style={{ textAlign: 'center', padding: '4rem 0' }}>
      <h1 style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>
        Smart Industrial Waste Exchange
      </h1>
      <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 3rem auto' }}>
        Connecting industrial waste generators with buyers and recyclers using AI-powered classification and smart matching algorithms.
      </p>
      
      <div className="grid grid-cols-2" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div className="glass-panel">
          <h2>Waste Generators</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            List your industrial waste, get AI-powered classifications and price estimates instantly.
          </p>
          <Link to="/register" className="btn btn-primary">Join as Generator</Link>
        </div>
        
        <div className="glass-panel">
          <h2>Buyers & Recyclers</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Find the exact materials you need with our smart matching algorithm based on quality and location.
          </p>
          <Link to="/register" className="btn btn-secondary">Join as Buyer</Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
