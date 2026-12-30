import React from 'react';
import { Navigate } from 'react-router-dom';

// Login and signup pages: users who are already logged in go to their dashboard.
// Reads the token on every render so logout takes effect without a page refresh.
const GuestRoute = ({ children }) => {
    if (!localStorage.getItem('token')) return children;
    return <Navigate to={`/${localStorage.getItem('userType')}dashboard`} />;
};

export default GuestRoute;
