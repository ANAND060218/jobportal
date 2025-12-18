import React from 'react';
import './Sidebar.css';
import { useNavigate } from 'react-router-dom';

const Sidebar = ({ isOpen, onClose, isAuth, logout }) => {
  const navigate = useNavigate();

  const handleProfileClick = () => {
    navigate('/profile');
    onClose(); // Optional: close sidebar after navigation
  };

  const handleLoginClick = () => {
    navigate('/login');
    onClose();
  };

  return (
    <div className={`sidebar ${isOpen ? 'open' : ''}`}>
      <button className="close-btn" onClick={onClose}>×</button>
      <ul>
        <li onClick={handleProfileClick}>👤 Profile</li>
        <li>⚙️ Settings</li>
        {isAuth ? (
          <li onClick={logout}>🚪 Logout</li>
        ) : (
          <li onClick={handleLoginClick}>🔐 Login</li>
        )}
      </ul>
    </div>
  );
};

export default Sidebar;
