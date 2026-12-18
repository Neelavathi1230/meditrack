import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './AuthPage';
import Dashboard from './Dashboard';
import MedicineForm from './MedicineForm';
import './style.css';

const Private = ({ children }) => localStorage.getItem('token') ? children : <Navigate to="/login" replace />;

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<AuthPage key="login" />} />
      <Route path="/register" element={<AuthPage key="register" isRegister />} />
      <Route path="/" element={<Private><Dashboard /></Private>} />
      <Route path="/add" element={<Private><MedicineForm /></Private>} />
      <Route path="/edit/:id" element={<Private><MedicineForm /></Private>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  </BrowserRouter>
);
