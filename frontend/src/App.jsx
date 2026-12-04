import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import GeneratorDashboard from './pages/GeneratorDashboard';
import CreateListing from './pages/CreateListing';
import BuyerDashboard from './pages/BuyerDashboard';
import Transactions from './pages/Transactions';
import SustainabilityDashboard from './pages/SustainabilityDashboard';
import { AuthContext } from './context/AuthContext';

const ProtectedRoute = ({ children, role }) => {
  const { user } = React.useContext(AuthContext);
  
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/sustainability" element={<SustainabilityDashboard />} />
          
          {/* Generator Routes */}
          <Route 
            path="/generator/dashboard" 
            element={<ProtectedRoute role="generator"><GeneratorDashboard /></ProtectedRoute>} 
          />
          <Route 
            path="/generator/create-listing" 
            element={<ProtectedRoute role="generator"><CreateListing /></ProtectedRoute>} 
          />
          
          {/* Buyer Routes */}
          <Route 
            path="/buyer/dashboard" 
            element={<ProtectedRoute role="buyer"><BuyerDashboard /></ProtectedRoute>} 
          />
          
          {/* Common Protected Routes */}
          <Route 
            path="/transactions" 
            element={<ProtectedRoute><Transactions /></ProtectedRoute>} 
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
