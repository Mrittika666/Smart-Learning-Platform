
import React, { useEffect, useState } from 'react';
import { Megaphone, Plus, Send } from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
    PageTitle,
    Empty,
    ErrorMessage
} from '../components/UI';

export default function Announcements() {
    const { user } = useAuth();

    const [rows, setRows] = useState([]);
    const [courses, setCourses] = useState([]);
    const [show, setShow] = useState(false);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        course_id: '',
        title: '',
        message: ''
    });

    async function load() {
        const announcements = await api.get('/announcements');
        setRows(announcements.data);

        const courseData = await api.get('/courses');
        setCourses(courseData.data);
    }

    useEffect(() => {
        load().catch(error => setError(error.message));
    }, []);

    async function create(e) {
        e.preventDefault();
        setError('');

        try {
            await api.post('/announcements', form);

            setShow(false);

            setForm({
                course_id: '',
                title: '',
                message: ''
            });

            await load();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Could not publish announcement'
            );
        }
    }

    return (
        <>
            <PageTitle
                eyebrow="CAMPUS UPDATES"
                title="Announcements"
                subtitle="Important news and updates from your classrooms."
                action={
                    user.role === 'teacher' && (
                        <button
                            className="primary-btn"
                            onClick={() => setShow(!show)}
                        >
                            <Plus size={17} />
                            New announcement
                        </button>
                    )
                }
            />

            <ErrorMessage error={error} />

            {show && (
                <form
                    className="panel form-panel"
                    onSubmit={create}
                >
                    <h3>Publish announcement</h3>

                    <label>
                        Course

                        <select
                            required
                            value={form.course_id}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    course_id: e.target.value
                                })
                            }
                        >
                            <option value="">Select course</option>

                            {courses.map(course => (
                                <option
                                    value={course.id}
                                    key={course.id}
                                >
                                    {course.title}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Title

                        <input
                            required
                            value={form.title}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    title: e.target.value
                                })
                            }
                        />
                    </label>

                    <label>
                        Message

                        <textarea
                            required
                            value={form.message}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    message: e.target.value
                                })
                            }
                        />
                    </label>

                    <button className="primary-btn">
                        <Send size={15} />
                        Publish
                    </button>
                </form>
            )}

            <div className="announcement-feed">
                {rows.map(announcement => (
                    <article
                        className="panel feed-card"
                        key={announcement.id}
                    >
                        <div className="announce-icon">
                            <Megaphone />
                        </div>

                        <div>
                            <div className="feed-meta">
                                {announcement.course_title}
                                {' · '}
                                {new Date(
                                    announcement.created_at
                                ).toLocaleDateString()}
                            </div>

                            <h3>{announcement.title}</h3>

                            <p>{announcement.message}</p>
                        </div>
                    </article>
                ))}

                {!rows.length && (
                    <Empty
                        title="No announcements"
                        text="New classroom updates will show up here."
                    />
                )}
            </div>
        </>
    );
}
