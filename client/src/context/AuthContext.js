import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            setUser(JSON.parse(userData));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        try {
            const response = await authService.login(email, password);
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            setUser(response.data.user);
            return response.data;
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const isAuthorized = (allowedRoles) => {
        if (!user) return false;
        if (allowedRoles.includes('Руководитель') && user.role === 'Руководитель') return true;
        if (allowedRoles.includes('PM') && user.role === 'PM') return true;
        if (allowedRoles.includes('Исполнитель') && user.role === 'Исполнитель') return true;
        return false;
    };

    const value = {
        user,
        login,
        logout,
        isAuthorized,
        loading
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

