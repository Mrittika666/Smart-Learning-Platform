
import React from 'react';
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import {
    AuthProvider,
    useAuth
} from './context/AuthContext';

import Layout from './components/Layout';

import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Assignments from './pages/Assignments';
import Attendance from './pages/Attendance';
import Announcements from './pages/Announcements';
import Chat from './pages/Chat';
import Meet from './pages/Meet';

function Protected() {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Layout />;
}

function Guest({ register = false }) {
    const { user } = useAuth();

    if (user) {
        return <Navigate to="/" replace />;
    }

    return <Auth register={register} />;
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>

                    <Route
                        path="/login"
                        element={<Guest />}
                    />

                    <Route
                        path="/register"
                        element={<Guest register />}
                    />

                    <Route element={<Protected />}>

                        <Route
                            path="/"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/courses"
                            element={<Courses />}
                        />

                        <Route
                            path="/assignments"
                            element={<Assignments />}
                        />

                        <Route
                            path="/attendance"
                            element={<Attendance />}
                        />

                        <Route
                            path="/announcements"
                            element={<Announcements />}
                        />

                        <Route
                            path="/chat"
                            element={<Chat />}
                        />

                        <Route
                            path="/meet"
                            element={<Meet />}
                        />

                    </Route>

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}
