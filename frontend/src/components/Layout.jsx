
import React, { useState } from 'react';
import {
    NavLink,
    Outlet,
    useNavigate
} from 'react-router-dom';

import {
    LayoutDashboard,
    Library,
    ClipboardList,
    CalendarCheck,
    Megaphone,
    MessageCircle,
    Video,
    LogOut,
    GraduationCap,
    Sun,
    Moon
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const links = [
    ['Dashboard', '/', 'LayoutDashboard'],
    ['My Courses', '/courses', 'Library'],
    ['Assignments', '/assignments', 'ClipboardList'],
    ['Attendance', '/attendance', 'CalendarCheck'],
    ['Announcements', '/announcements', 'Megaphone'],
    ['Class Chat', '/chat', 'MessageCircle'],
    ['Meet', '/meet', 'Video']
];

const icons = {
    LayoutDashboard,
    Library,
    ClipboardList,
    CalendarCheck,
    Megaphone,
    MessageCircle,
    Video
};

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [dark, setDark] = useState(false);

    function exit() {
        logout();
        navigate('/login');
    }

    return (
        <div className={dark ? 'app dark' : 'app'}>

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="brand">
                    <span className="brand-icon">
                        <GraduationCap size={23} />
                    </span>

                    <span>
                        LearnSpace
                        <small>SMART LEARNING</small>
                    </span>
                </div>

                <div className="side-label">MENU</div>

                <nav>
                    {links.map(([label, to, ic]) => {
                        const Icon = icons[ic];

                        return (
                            <NavLink
                                end={to === '/'}
                                key={to}
                                to={to}
                                className={({ isActive }) =>
                                    isActive
                                        ? 'nav-link active'
                                        : 'nav-link'
                                }
                            >
                                <Icon size={18} />
                                {label}
                            </NavLink>
                        );
                    })}
                </nav>

                {/* User Profile */}
                <div className="side-bottom">

                    <div className="profile-mini">
                        <div className="avatar">
                            {user?.name?.[0]?.toUpperCase()}
                        </div>

                        <div>
                            <b>{user?.name}</b>
                            <small>{user?.role}</small>
                        </div>
                    </div>

                    <button
                        className="nav-link logout"
                        onClick={exit}
                    >
                        <LogOut size={18} />
                        Sign out
                    </button>

                </div>
            </aside>

            {/* Main Content */}
            <main className="main">

                <header className="topbar">

                    <div>
                        <span className="muted">
                            Learning workspace /
                        </span>

                        <b>
                            {user?.role === 'teacher'
                                ? 'Teacher portal'
                                : 'Student portal'}
                        </b>
                    </div>

                    <div className="top-actions">

                        <button
                            className="icon-btn"
                            onClick={() => setDark(!dark)}
                            title="Toggle theme"
                        >
                            {dark
                                ? <Sun size={18} />
                                : <Moon size={18} />}
                        </button>

                        <div className="avatar small-avatar">
                            {user?.name?.[0]?.toUpperCase()}
                        </div>

                    </div>
                </header>

                {/* Child pages render here */}
                <div className="content">
                    <Outlet />
                </div>

            </main>
        </div>
    );
}
