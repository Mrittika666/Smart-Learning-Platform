
import React, {
    createContext,
    useContext,
    useState,
    useEffect
} from 'react';

import API from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem('user');
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    useEffect(() => {
        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
        } else {
            localStorage.removeItem('user');
        }
    }, [user]);

    async function login(email, password) {
        const response = await API.post('/auth/login', {
            email,
            password
        });

        const { user, token } = response.data;

        localStorage.setItem('token', token);
        setUser(user);

        return user;
    }

    async function register(name, email, password, role) {
        const response = await API.post('/auth/register', {
            name,
            email,
            password,
            role
        });

        const { user, token } = response.data;

        localStorage.setItem('token', token);
        setUser(user);

        return user;
    }

    function logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{ user, login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
