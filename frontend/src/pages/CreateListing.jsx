import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import axios from 'axios';

const CreateListing = () => {
  const [file, setFile] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    wasteType: '', quantity: '', physicalCondition: 50, cleanliness: 50, reusability: 50
  });

  const navigate = useNavigate();

  const handleImageUpload = async (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    
    if (selectedFile) {
      setAiLoading(true);
      const fd = new FormData();
      fd.append('file', selectedFile);
      
      try {
        const res = await axios.post('http://localhost:8000/predict-waste', fd);
        setAiResult(res.data);
        setFormData({ ...formData, wasteType: res.data.predicted_class });
      } catch (error) {
        console.error("AI Error", error);
        alert(error.response?.data?.detail || "AI Service Unavailable. Please set waste type manually.");
      } finally {
        setAiLoading(false);
      }
    }
  };

  const calculateQuality = () => {
    const p = Number(formData.physicalCondition);
    const c = Number(formData.cleanliness);
    const r = Number(formData.reusability);
    return (p * 0.40) + (c * 0.30) + (r * 0.30);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert('Please upload an image');
    if (!formData.wasteType) return alert('Waste type is required');

    const submitData = new FormData();
    submitData.append('image', file);
    submitData.append('wasteType', formData.wasteType);
    submitData.append('quantity', formData.quantity);
    submitData.append('physicalCondition', formData.physicalCondition);
    submitData.append('cleanliness', formData.cleanliness);
    submitData.append('reusability', formData.reusability);
    if (aiResult) submitData.append('aiConfidence', aiResult.confidence);

    setIsSubmitting(true);
    try {
      await api.post('/listings', submitData);
      navigate('/generator/dashboard');
    } catch (error) {
      console.error(error);
      alert('Error creating listing: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentScore = calculateQuality();

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem' }}>Create Waste Listing</h2>
      
      <div className="grid grid-cols-2">
        <div className="glass-panel">
          <h3>1. AI Image Classification</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Upload an image for automatic classification using MobileNetV2.</p>
          
          <input type="file" accept="image/*" onChange={handleImageUpload} style={{ marginTop: '1rem', width: '100%' }} />
          
          {aiLoading && <p style={{ color: 'var(--warning-color)', marginTop: '1rem' }}>Analyzing image...</p>}
          
          {aiResult && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px' }}>
              <p><strong>Detected Class:</strong> {aiResult.predicted_class.toUpperCase()}</p>
              <p><strong>Confidence:</strong> {(aiResult.confidence * 100).toFixed(1)}%</p>
            </div>
          )}
        </div>

        <div className="glass-panel">
          <h3>2. Listing Details</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Waste Type</label>
              <input type="text" className="form-control" value={formData.wasteType} onChange={e => setFormData({...formData, wasteType: e.target.value})} required />
            </div>
            
            <div className="form-group">
              <label className="form-label">Quantity (kg)</label>
              <input type="number" className="form-control" min="1" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} required />
            </div>

            <div style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
              <h4>Quality Assessment</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Live Score: {currentScore.toFixed(1)}/100</p>
              
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label className="form-label">Physical Condition (0-100) - 40% weight</label>
                <input type="range" min="0" max="100" value={formData.physicalCondition} onChange={e => setFormData({...formData, physicalCondition: e.target.value})} style={{ width: '100%' }} />
                <span style={{ fontSize: '0.8rem' }}>{formData.physicalCondition}</span>
              </div>
              
              <div className="form-group">
                <label className="form-label">Cleanliness (0-100) - 30% weight</label>
                <input type="range" min="0" max="100" value={formData.cleanliness} onChange={e => setFormData({...formData, cleanliness: e.target.value})} style={{ width: '100%' }} />
                <span style={{ fontSize: '0.8rem' }}>{formData.cleanliness}</span>
              </div>

              <div className="form-group">
                <label className="form-label">Reusability (0-100) - 30% weight</label>
                <input type="range" min="0" max="100" value={formData.reusability} onChange={e => setFormData({...formData, reusability: e.target.value})} style={{ width: '100%' }} />
                <span style={{ fontSize: '0.8rem' }}>{formData.reusability}</span>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={isSubmitting}>
              {isSubmitting ? 'Publishing...' : 'Publish Listing'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateListing;
