
import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import AssessmentFlow from './components/AssessmentFlow';
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login';
import { AuthService } from './services/AuthService';
import './App.css';

const ProtectedRoute = ({ children }) => {
  if (!AuthService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <Router>
      <div className="app">
        <header className="app-header">
          <div className="logo">Turquoic Developer Assessment</div>
          <nav>
            <NavLink to="/" end className={({ isActive }) => isActive ? "active" : ""}>Assessment</NavLink>
            <NavLink to="/admin" className={({ isActive }) => isActive ? "active" : ""}>Admin</NavLink>
          </nav>
        </header>
        <main>
          <Routes>
            <Route path="/" element={<AssessmentFlow />} />
            <Route path="/login" element={<Login />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
        <footer className="app-footer">
          <p>&copy; 2025 Turquoic - Criscademy. All rights reserved.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
