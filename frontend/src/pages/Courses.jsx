
import React, { useEffect, useState } from 'react';
import {
    Plus,
    BookOpen,
    Users,
    ArrowRight,
    Copy,
    KeyRound,
    GraduationCap,
    X,
    Mail
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageTitle, Empty, ErrorMessage } from '../components/UI';

export default function Courses() {
    const { user } = useAuth();

    const [items, setItems] = useState([]);
    const [discover, setDiscover] = useState([]);
    const [show, setShow] = useState(false);

    const [form, setForm] = useState({
        title: '',
        description: ''
    });

    const [classroomCode, setClassroomCode] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [copiedId, setCopiedId] = useState(null);

    // STUDENT LIST STATES
    const [selectedClassroom, setSelectedClassroom] = useState(null);
    const [students, setStudents] = useState([]);
    const [studentsLoading, setStudentsLoading] = useState(false);
    const [studentsError, setStudentsError] = useState('');

    async function load() {
        const response = await api.get('/courses');
        setItems(response.data);

        if (user?.role === 'student') {
            const available = await api.get('/courses/discover');
            setDiscover(available.data);
        }
    }

    useEffect(() => {
        load().catch(error => setError(error.message));
    }, []);

    async function create(e) {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await api.post('/courses', form);

            setForm({
                title: '',
                description: ''
            });

            setShow(false);

            await load();

            setSuccess(
                `Classroom created successfully! Code: ${response.data.classroom?.classroom_code || ''
                }`
            );
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to create classroom'
            );
        }
    }

    async function joinWithCode(e) {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const response = await api.post('/classrooms/join', {
                classroom_code: classroomCode
            });

            setSuccess(response.data.message);
            setClassroomCode('');

            await load();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to join classroom'
            );
        } finally {
            setLoading(false);
        }
    }

    async function enroll(id) {
        setError('');
        setSuccess('');

        try {
            await api.post(`/courses/${id}/enroll`);

            setSuccess('You have joined the course successfully!');
            await load();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to enroll'
            );
        }
    }

    async function copyCode(code, id) {
        try {
            await navigator.clipboard.writeText(code);
            setCopiedId(id);

            setTimeout(() => {
                setCopiedId(null);
            }, 2000);
        } catch {
            setError('Unable to copy classroom code.');
        }
    }

    // VIEW CLASSROOM STUDENTS
    async function viewStudents(course) {
        setSelectedClassroom(course);
        setStudents([]);
        setStudentsError('');
        setStudentsLoading(true);

        try {
            const response = await api.get(
                `/courses/${course.id}/students`
            );

            setStudents(response.data);
        } catch (error) {
            setStudentsError(
                error.response?.data?.message ||
                'Unable to load classroom students.'
            );
        } finally {
            setStudentsLoading(false);
        }
    }

    function closeStudents() {
        setSelectedClassroom(null);
        setStudents([]);
        setStudentsError('');
    }

    return (
        <>
            <PageTitle
                eyebrow="LEARNING SPACE"
                title="My Classrooms"
                subtitle={
                    user?.role === 'teacher'
                        ? 'Create and manage your learning communities.'
                        : 'Join classrooms and explore your learning communities.'
                }
                action={
                    user?.role === 'teacher' && (
                        <button
                            className="primary-btn"
                            onClick={() => {
                                setShow(!show);
                                setError('');
                                setSuccess('');
                            }}
                        >
                            <Plus size={17} />
                            Create classroom
                        </button>
                    )
                }
            />

            <ErrorMessage error={error} />

            {success && (
                <div
                    className="panel"
                    style={{
                        padding: '14px 18px',
                        marginBottom: 20,
                        color: '#16834a'
                    }}
                >
                    {success}
                </div>
            )}

            {/* TEACHER CREATE CLASSROOM */}
            {user?.role === 'teacher' && show && (
                <form
                    className="panel form-panel"
                    onSubmit={create}
                >
                    <h3>Create a new classroom</h3>

                    <label>
                        Classroom name
                        <input
                            required
                            maxLength={150}
                            value={form.title}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    title: e.target.value
                                })
                            }
                            placeholder="e.g. Web Development"
                        />
                    </label>

                    <label>
                        Classroom description
                        <textarea
                            value={form.description}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    description: e.target.value
                                })
                            }
                            placeholder="What will students learn in this classroom?"
                        />
                    </label>

                    <button className="primary-btn" type="submit">
                        <Plus size={16} />
                        Create classroom
                    </button>
                </form>
            )}

            {/* STUDENT JOIN CLASSROOM */}
            {user?.role === 'student' && (
                <section className="panel form-panel">
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            marginBottom: 15
                        }}
                    >
                        <div className="course-dot">
                            <KeyRound size={21} />
                        </div>

                        <div>
                            <h3>Join a classroom</h3>
                            <p className="muted">
                                Enter the classroom code shared by your teacher.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={joinWithCode}>
                        <label>
                            Classroom code
                            <input
                                required
                                value={classroomCode}
                                onChange={e =>
                                    setClassroomCode(
                                        e.target.value.toUpperCase()
                                    )
                                }
                                placeholder="Enter code e.g. 12EEDD55"
                                maxLength={20}
                            />
                        </label>

                        <button
                            className="primary-btn"
                            type="submit"
                            disabled={loading}
                        >
                            <Users size={16} />
                            {loading ? 'Joining...' : 'Join classroom'}
                        </button>
                    </form>
                </section>
            )}

            {/* MY CLASSROOMS */}
            <h3 className="section-heading">
                {user?.role === 'teacher'
                    ? 'Classrooms you teach'
                    : 'My enrolled classrooms'}

                <span>{items.length}</span>
            </h3>

            <div className="course-grid">
                {items.map((course, index) => (
                    <article
                        className="course-card"
                        key={course.id}
                    >
                        <div className={`course-cover cover-${index % 4}`}>
                            <div className="cover-symbol">
                                <BookOpen size={34} />
                            </div>

                            <span>
                                CLASSROOM · {String(course.id).padStart(2, '0')}
                            </span>
                        </div>

                        <div className="course-body">
                            <h3>{course.title}</h3>

                            <p>
                                {course.description ||
                                    'Explore assignments, announcements and classroom activities.'}
                            </p>

                            <div className="course-footer">
                                <span>
                                    <GraduationCap size={15} />
                                    {course.teacher_name || 'Your classroom'}
                                </span>
                            </div>

                            {/* TEACHER CLASSROOM CODE */}
                            {user?.role === 'teacher' && (
                                <div
                                    style={{
                                        marginTop: 16,
                                        padding: 12,
                                        background: 'var(--bg, #f5f4fa)',
                                        borderRadius: 10
                                    }}
                                >
                                    <small className="muted">
                                        CLASSROOM CODE
                                    </small>

                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: 8,
                                            marginTop: 6
                                        }}
                                    >
                                        <strong
                                            style={{
                                                letterSpacing: 2,
                                                fontSize: 17
                                            }}
                                        >
                                            {course.classroom_code || 'Not available'}
                                        </strong>

                                        {course.classroom_code && (
                                            <button
                                                type="button"
                                                className="text-btn"
                                                onClick={() =>
                                                    copyCode(
                                                        course.classroom_code,
                                                        course.id
                                                    )
                                                }
                                            >
                                                <Copy size={15} />
                                                {copiedId === course.id
                                                    ? 'Copied!'
                                                    : 'Copy'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* VIEW JOINED STUDENTS */}
                            {user?.role === 'teacher' && (
                                <button
                                    type="button"
                                    className="primary-btn"
                                    style={{
                                        width: '100%',
                                        justifyContent: 'center',
                                        marginTop: 14
                                    }}
                                    onClick={() => viewStudents(course)}
                                >
                                    <Users size={16} />
                                    View Joined Students
                                </button>
                            )}
                        </div>
                    </article>
                ))}

                {!items.length && (
                    <Empty
                        title="No classrooms yet"
                        text={
                            user?.role === 'teacher'
                                ? 'Create your first classroom to invite students.'
                                : 'Join a classroom using a code shared by your teacher.'
                        }
                    />
                )}
            </div>

            {/* STUDENT DISCOVER COURSES */}
            {user?.role === 'student' && (
                <>
                    <h3 className="section-heading">
                        Discover courses
                        <span>{discover.length}</span>
                    </h3>

                    <div className="course-grid">
                        {discover.map((course, index) => (
                            <article
                                className="course-card"
                                key={course.id}
                            >
                                <div className={`course-cover cover-${index % 4}`}>
                                    <div className="cover-symbol">
                                        <BookOpen size={34} />
                                    </div>

                                    <span>AVAILABLE CLASSROOM</span>
                                </div>

                                <div className="course-body">
                                    <h3>{course.title}</h3>

                                    <p>
                                        {course.description ||
                                            'Start learning with this classroom.'}
                                    </p>

                                    <div className="course-footer">
                                        <span>
                                            {course.teacher_name || 'Instructor'}
                                        </span>

                                        <button
                                            className="text-btn"
                                            onClick={() => enroll(course.id)}
                                        >
                                            Enroll
                                            <ArrowRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}

                        {!discover.length && (
                            <Empty
                                title="No available courses"
                                text="You are all caught up with available courses."
                            />
                        )}
                    </div>
                </>
            )}

            {/* JOINED STUDENTS PANEL */}
            {selectedClassroom && (
                <div
                    onClick={closeStudents}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.55)',
                        zIndex: 1000,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 16
                    }}
                >
                    <div
                        className="panel"
                        onClick={e => e.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: 520,
                            maxHeight: '80vh',
                            overflowY: 'auto',
                            padding: 24
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 12
                            }}
                        >
                            <div>
                                <h2 style={{ margin: 0 }}>
                                    Joined Students
                                </h2>
                                <p className="muted" style={{ marginTop: 6 }}>
                                    {selectedClassroom.title}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="text-btn"
                                onClick={closeStudents}
                                aria-label="Close students panel"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div
                            style={{
                                margin: '18px 0',
                                padding: 14,
                                borderRadius: 10,
                                background: 'var(--bg, #f5f4fa)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12
                            }}
                        >
                            <Users size={24} />
                            <div>
                                <strong style={{ fontSize: 20 }}>
                                    {students.length}
                                </strong>
                                <p className="muted" style={{ margin: 0 }}>
                                    Joined students
                                </p>
                            </div>
                        </div>

                        {studentsLoading && (
                            <p>Loading students...</p>
                        )}

                        {studentsError && (
                            <ErrorMessage error={studentsError} />
                        )}

                        {!studentsLoading &&
                            !studentsError &&
                            students.length === 0 && (
                                <Empty
                                    title="No students joined yet"
                                    text="Students will appear here after joining with your classroom code."
                                />
                            )}

                        {!studentsLoading &&
                            !studentsError &&
                            students.length > 0 && (
                                <div>
                                    {students.map((student, index) => (
                                        <div
                                            key={student.id}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 12,
                                                padding: '13px 0',
                                                borderBottom: '1px solid var(--border, #e5e5e5)'
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: 40,
                                                    height: 40,
                                                    borderRadius: '50%',
                                                    background: 'var(--bg, #f0eef8)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    flexShrink: 0
                                                }}
                                            >
                                                <GraduationCap size={20} />
                                            </div>

                                            <div style={{ minWidth: 0 }}>
                                                <strong>
                                                    {student.name || `Student ${index + 1}`}
                                                </strong>

                                                <p
                                                    className="muted"
                                                    style={{
                                                        margin: '4px 0 0',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 6,
                                                        overflowWrap: 'anywhere'
                                                    }}
                                                >
                                                    <Mail size={13} />
                                                    {student.email}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                        <button
                            type="button"
                            className="primary-btn"
                            style={{
                                width: '100%',
                                justifyContent: 'center',
                                marginTop: 20
                            }}
                            onClick={closeStudents}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
