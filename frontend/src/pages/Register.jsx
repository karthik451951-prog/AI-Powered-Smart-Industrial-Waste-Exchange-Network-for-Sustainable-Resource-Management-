import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'generator', organization: '', location: ''
  });
  const [error, setError] = useState('');
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await register(formData);
      if (user.role === 'generator') navigate('/generator/dashboard');
      else navigate('/buyer/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div style={{ maxWidth: '500px', margin: '2rem auto' }} className="glass-panel">
      <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Create Account</h2>
      {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Role</label>
          <select 
            className="form-control" 
            value={formData.role} 
            onChange={(e) => setFormData({...formData, role: e.target.value})}
          >
            <option value="generator">Waste Generator</option>
            <option value="buyer">Buyer / Recycler</option>
          </select>
        </div>
        
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input type="text" className="form-control" required onChange={(e) => setFormData({...formData, name: e.target.value})} />
        </div>
        
        <div className="form-group">
          <label className="form-label">Email</label>
          <input type="email" className="form-control" required onChange={(e) => setFormData({...formData, email: e.target.value})} />
        </div>
        
        <div className="form-group">
          <label className="form-label">Password</label>
          <input type="password" className="form-control" required onChange={(e) => setFormData({...formData, password: e.target.value})} />
        </div>
        
        <div className="form-group">
          <label className="form-label">Organization Name</label>
          <input type="text" className="form-control" onChange={(e) => setFormData({...formData, organization: e.target.value})} />
        </div>
        
        <div className="form-group">
          <label className="form-label">Location (City)</label>
          <input type="text" className="form-control" onChange={(e) => setFormData({...formData, location: e.target.value})} />
        </div>
        
        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
          Register
        </button>
      </form>
    </div>
  );
};

export default Register;
