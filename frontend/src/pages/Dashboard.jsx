
import React, { useEffect, useState } from 'react';
import {
    BookOpen,
    ClipboardList,
    CalendarCheck,
    TrendingUp,
    ArrowUpRight,
    Sparkles,
    Clock,
    CheckCircle,
    AlertCircle
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageTitle, Empty } from '../components/UI';

export default function Dashboard() {
    const { user } = useAuth();

    const [stats, setStats] = useState({
        courses: 0,
        assignments: 0,
        present: 0,
        totalAttendance: 0
    });

    const [courses, setCourses] = useState([]);
    const [ann, setAnn] = useState([]);
    const [assignments, setAssignments] = useState([]);

    useEffect(() => {
        api.get('/stats')
            .then(response => setStats(response.data))
            .catch(error => console.error('Stats error:', error));

        api.get('/courses')
            .then(response => setCourses(response.data))
            .catch(error => console.error('Courses error:', error));

        api.get('/announcements')
            .then(response => setAnn(response.data.slice(0, 3)))
            .catch(error => console.error('Announcements error:', error));

        api.get('/assignments')
            .then(response => setAssignments(response.data))
            .catch(error => console.error('Assignments error:', error));
    }, []);

    const attendance = stats.totalAttendance
        ? Math.round((stats.present / stats.totalAttendance) * 100)
        : 0;

    const upcomingAssignments = [...assignments]
        .filter(item => item.due_date)
        .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
        .slice(0, 4);

    const formatDate = date => {
        return new Date(date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const getAssignmentStatus = item => {
        if (user?.role === 'student') {
            if (item.submission_status === 'Done') {
                return {
                    label: 'Done',
                    tone: 'success',
                    icon: <CheckCircle size={14} />
                };
            }

            if (item.submission_status) {
                return {
                    label: item.submission_status,
                    tone: 'warning',
                    icon: <Clock size={14} />
                };
            }
        }

        if (new Date(item.due_date) < new Date()) {
            return {
                label: 'Overdue',
                tone: 'danger',
                icon: <AlertCircle size={14} />
            };
        }

        return {
            label: 'Upcoming',
            tone: 'warning',
            icon: <Clock size={14} />
        };
    };

    return (
        <>
            <PageTitle
                eyebrow="OVERVIEW"
                title={`Good to see you, ${user?.name?.split(' ')[0]} 👋`}
                subtitle="Here's what's happening in your learning space today."
            />

            <div className="welcome-banner">
                <div>
                    <span className="banner-kicker">
                        <Sparkles size={14} /> YOUR LEARNING SPACE
                    </span>

                    <h2>
                        Small steps lead to
                        <br />
                        big achievements.
                    </h2>

                    <p>Stay curious. Keep learning. Make today count.</p>
                </div>

                <div className="banner-graphic">
                    <div className="book-circle">
                        <BookOpen size={50} />
                    </div>
                    <span className="float-tag">✦ Keep going!</span>
                </div>
            </div>

            <div className="stat-grid">
                <Stat
                    icon={<BookOpen />}
                    label="My courses"
                    value={stats.courses}
                    tone="purple"
                />

                <Stat
                    icon={<ClipboardList />}
                    label="Assignments"
                    value={stats.assignments}
                    tone="orange"
                />

                <Stat
                    icon={<CalendarCheck />}
                    label="Attendance"
                    value={user?.role === 'student' ? `${attendance}%` : '—'}
                    tone="green"
                />

                <Stat
                    icon={<TrendingUp />}
                    label="Learning status"
                    value="Active"
                    tone="blue"
                />
            </div>

            <div className="dashboard-grid">

                {/* UPCOMING ASSIGNMENTS */}
                <section className="panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Upcoming Assignments</h3>
                            <p>
                                {user?.role === 'teacher'
                                    ? 'Keep track of your assigned work'
                                    : 'Stay on top of your learning tasks'}
                            </p>
                        </div>

                        <span className="tag">ASSIGNMENTS</span>
                    </div>

                    {upcomingAssignments.length ? (
                        upcomingAssignments.map(item => {
                            const status = getAssignmentStatus(item);

                            return (
                                <div className="announcement-row" key={item.id}>
                                    <div className="announce-icon">
                                        <ClipboardList size={18} />
                                    </div>

                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <b>{item.title}</b>

                                        <p>
                                            {item.course_title || 'Course'}
                                        </p>

                                        <small>
                                            Due: {formatDate(item.due_date)}
                                        </small>

                                        <div style={{ marginTop: 8 }}>
                                            <span className={`tag ${status.tone}`}>
                                                {status.icon} {status.label}
                                            </span>
                                        </div>
                                    </div>

                                    <ArrowUpRight size={16} />
                                </div>
                            );
                        })
                    ) : (
                        <Empty
                            title="No assignments yet"
                            text="New assignments will appear here when your teacher creates them."
                        />
                    )}
                </section>

                {/* MY COURSES */}
                <section className="panel">
                    <div className="panel-heading">
                        <div>
                            <h3>My Classrooms</h3>
                            <p>Your active learning tracks</p>
                        </div>
                    </div>

                    {courses.length ? (
                        courses.slice(0, 4).map(course => (
                            <div className="course-mini" key={course.id}>
                                <div className="course-dot">
                                    {course.title?.[0]}
                                </div>

                                <div>
                                    <b>{course.title}</b>
                                    <small>
                                        {course.teacher_name || 'Your course'}
                                    </small>
                                </div>

                                <ArrowUpRight size={16} />
                            </div>
                        ))
                    ) : (
                        <Empty
                            title="No courses yet"
                            text={
                                user?.role === 'teacher'
                                    ? 'Create your first course in My Courses.'
                                    : 'Join a course to get started.'
                            }
                        />
                    )}
                </section>
            </div>

            {/* LATEST ANNOUNCEMENTS */}
            <section className="panel announcement-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Latest Announcements</h3>
                        <p>Updates from your learning community</p>
                    </div>
                </div>

                {ann.length ? (
                    ann.map(item => (
                        <div className="announcement-row" key={item.id}>
                            <div className="announce-icon">✦</div>

                            <div>
                                <b>{item.title}</b>
                                <p>{item.message}</p>
                                <small>{item.course_title}</small>
                            </div>
                        </div>
                    ))
                ) : (
                    <Empty
                        title="All caught up"
                        text="New course announcements will appear here."
                    />
                )}
            </section>
        </>
    );
}

function Stat({ icon, label, value, tone }) {
    return (
        <div className="stat-card">
            <div className={`stat-icon ${tone}`}>
                {icon}
            </div>

            <div>
                <small>{label}</small>
                <strong>{value}</strong>
            </div>
        </div>
    );
}
