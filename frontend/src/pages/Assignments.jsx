
import React, { useEffect, useState } from 'react';
import {
    Plus,
    ClipboardList,
    CalendarDays,
    Send,
    Paperclip
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
    PageTitle,
    Empty,
    ErrorMessage
} from '../components/UI';

export default function Assignments() {
    const { user } = useAuth();

    const [items, setItems] = useState([]);
    const [courses, setCourses] = useState([]);
    const [show, setShow] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [answers, setAnswers] = useState({});
    const [files, setFiles] = useState({});
    const [loading, setLoading] = useState({});
    const [submissions, setSubmissions] = useState({});
    const [expanded, setExpanded] = useState({});

    const [form, setForm] = useState({
        course_id: '',
        title: '',
        description: '',
        due_date: ''
    });

    async function load() {
        const assignmentData = await api.get('/assignments');
        setItems(assignmentData.data);

        const courseData = await api.get('/courses');
        setCourses(courseData.data);
    }

    useEffect(() => {
        load().catch(error => setError(error.message));
    }, []);

    async function create(e) {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const webCourse = courses.find(
                course =>
                    course.title?.toLowerCase() === 'web development'
            );

            if (!webCourse) {
                setError('Web Development course not found.');
                return;
            }

            await api.post('/assignments', {
                ...form,
                course_id: webCourse.id
            });

            setShow(false);

            setForm({
                course_id: '',
                title: '',
                description: '',
                due_date: ''
            });

            await load();
            setSuccess('Assignment created successfully.');
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to create assignment'
            );
        }
    }

    async function submit(id) {
        setError('');
        setSuccess('');

        const selectedFile = files[id];
        const answer = answers[id] || '';

        if (!selectedFile && !answer.trim()) {
            setError('Please write an answer or select a file.');
            return;
        }

        if (selectedFile && selectedFile.size > 10 * 1024 * 1024) {
            setError('File size must be less than 10 MB.');
            return;
        }

        setLoading(previous => ({ ...previous, [id]: true }));

        try {
            const data = new FormData();
            data.append('answer', answer);

            if (selectedFile) {
                data.append('file', selectedFile);
            }

            await api.post(`/assignments/${id}/submit`, data);

            setSuccess('Assignment submitted successfully!');

            setAnswers(previous => ({
                ...previous,
                [id]: ''
            }));

            setFiles(previous => ({
                ...previous,
                [id]: null
            }));

            await load();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Assignment submission failed.'
            );
        } finally {
            setLoading(previous => ({
                ...previous,
                [id]: false
            }));
        }
    }

    async function viewSubmissions(id) {
        setError('');

        if (expanded[id]) {
            setExpanded(previous => ({
                ...previous,
                [id]: false
            }));
            return;
        }

        try {
            const response = await api.get(
                `/assignments/${id}/submissions`
            );

            setSubmissions(previous => ({
                ...previous,
                [id]: response.data
            }));

            setExpanded(previous => ({
                ...previous,
                [id]: true
            }));
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to load submissions.'
            );
        }
    }

    return (
        <>
            <PageTitle
                eyebrow="COURSEWORK"
                title="Assignments"
                subtitle="Keep track of tasks, deadlines and submissions."
                action={
                    user.role === 'teacher' && (
                        <button
                            className="primary-btn"
                            onClick={() => setShow(!show)}
                        >
                            <Plus size={17} />
                            New assignment
                        </button>
                    )
                }
            />

            <ErrorMessage error={error} />

            {success && (
                <p style={{
                    color: '#16a34a',
                    marginBottom: '15px',
                    fontWeight: 600
                }}>
                    {success}
                </p>
            )}

            {show && (
                <form
                    className="panel form-panel"
                    onSubmit={create}
                >
                    <h3>Create assignment</h3>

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
                        Instructions
                        <textarea
                            value={form.description}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    description: e.target.value
                                })
                            }
                        />
                    </label>

                    <label>
                        Due date
                        <input
                            type="date"
                            value={form.due_date}
                            onChange={e =>
                                setForm({
                                    ...form,
                                    due_date: e.target.value
                                })
                            }
                        />
                    </label>

                    <button className="primary-btn">
                        Create assignment
                    </button>
                </form>
            )}

            <div className="assignment-list">
                {items.map(assignment => (
                    <React.Fragment key={assignment.id}>
                        <article className="panel assignment-card">

                            <div className="assignment-icon">
                                <ClipboardList />
                            </div>

                            <div className="assignment-info">
                                <span className="eyebrow">
                                    {assignment.course_title}
                                </span>

                                <h3>{assignment.title}</h3>

                                <p>
                                    {assignment.description ||
                                        'Review the task instructions and complete your submission.'}
                                </p>

                                <small>
                                    <CalendarDays size={14} />
                                    {' '}Due:{' '}
                                    {assignment.due_date
                                        ? new Date(
                                            assignment.due_date
                                        ).toLocaleDateString()
                                        : 'Not specified'}
                                </small>
                                {user.role === 'student' && assignment.submission_status && (
                                    <div style={{ marginTop: '12px' }}>
                                        <span
                                            className="status-pill"
                                            style={{
                                                background: assignment.submission_status === 'Done'
                                                    ? '#dcfce7'
                                                    : '#fef3c7',
                                                color: assignment.submission_status === 'Done'
                                                    ? '#166534'
                                                    : '#92400e'
                                            }}
                                        >
                                            {assignment.submission_status === 'Done'
                                                ? '✓ Work Done'
                                                : '⏳ Submitted - Pending Review'}
                                        </span>
                                    </div>
                                )}

                                {user.role === 'student' && (
                                    <div className="submit-row">

                                        <textarea
                                            placeholder="Write your answer or submission notes..."
                                            value={answers[assignment.id] || ''}
                                            onChange={e =>
                                                setAnswers({
                                                    ...answers,
                                                    [assignment.id]: e.target.value
                                                })
                                            }
                                        />

                                        <label
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                flexWrap: 'wrap',
                                                margin: '12px 0'
                                            }}
                                        >
                                            <Paperclip size={18} />
                                            <span>Attach assignment file:</span>

                                            <input
                                                type="file"
                                                accept=".pdf,.docx,.jpg,.jpeg,.png"
                                                onChange={e =>
                                                    setFiles({
                                                        ...files,
                                                        [assignment.id]:
                                                            e.target.files[0] || null
                                                    })
                                                }
                                            />
                                        </label>

                                        {files[assignment.id] && (
                                            <p>
                                                Selected: {files[assignment.id].name}
                                            </p>
                                        )}

                                        <button
                                            type="button"
                                            className="primary-btn"
                                            disabled={!!loading[assignment.id]}
                                            onClick={() => submit(assignment.id)}
                                        >
                                            <Send size={15} />
                                            {loading[assignment.id]
                                                ? 'Submitting...'
                                                : 'Submit Assignment'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div>
                                <span className="status-pill">
                                    {user.role === 'teacher'
                                        ? 'Published'
                                        : 'Open'}
                                </span>

                                {user.role === 'teacher' && (
                                    <button
                                        type="button"
                                        className="primary-btn"
                                        style={{ marginTop: '12px' }}
                                        onClick={() =>
                                            viewSubmissions(assignment.id)
                                        }
                                    >
                                        {expanded[assignment.id]
                                            ? 'Hide Submissions'
                                            : 'View Submissions'}
                                    </button>
                                )}
                            </div>
                        </article>

                        {user.role === 'teacher' &&
                            expanded[assignment.id] && (
                                <div
                                    className="panel"
                                    style={{ marginTop: '10px' }}
                                >
                                    <h3>Student Submissions</h3>

                                    {(!submissions[assignment.id] ||
                                        submissions[assignment.id].length === 0) ? (
                                        <p>
                                            No students have submitted this assignment yet.
                                        </p>
                                    ) : (
                                        submissions[assignment.id].map(
                                            submission => (
                                                <div
                                                    key={submission.id}
                                                    style={{
                                                        padding: '15px',
                                                        borderBottom: '1px solid #ddd'
                                                    }}
                                                >
                                                    <h4>
                                                        {submission.student_name}
                                                    </h4>

                                                    <p>
                                                        {submission.student_email}
                                                    </p>

                                                    <p>
                                                        Answer: {submission.answer ||
                                                            'File submitted'}
                                                    </p>


                                                    {submission.file_path && (
                                                        <p style={{ margin: '12px 0' }}>
                                                            <Paperclip size={16} />

                                                            <a
                                                                href={`${import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')}${submission.file_path}`}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                download
                                                                style={{
                                                                    marginLeft: '8px',
                                                                    fontWeight: 600
                                                                }}
                                                            >
                                                                Download {submission.file_name}
                                                            </a>
                                                        </p>
                                                    )}

                                                    <div style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '12px',
                                                        marginTop: '15px',
                                                        flexWrap: 'wrap'
                                                    }}>
                                                        <span className="status-pill">
                                                            {submission.status || 'Pending'}
                                                        </span>

                                                        {submission.status !== 'Done' && (
                                                            <button
                                                                type="button"
                                                                className="primary-btn"
                                                                onClick={async () => {
                                                                    try {
                                                                        await api.patch(
                                                                            `/submissions/${submission.id}/done`
                                                                        );

                                                                        setSubmissions(previous => ({
                                                                            ...previous,
                                                                            [assignment.id]: previous[assignment.id].map(item =>
                                                                                item.id === submission.id
                                                                                    ? { ...item, status: 'Done' }
                                                                                    : item
                                                                            )
                                                                        }));

                                                                        setSuccess('Submission marked as done!');
                                                                    } catch (error) {
                                                                        setError(
                                                                            error.response?.data?.message ||
                                                                            'Unable to update submission.'
                                                                        );
                                                                    }
                                                                }}
                                                            >
                                                                Mark as Done
                                                            </button>
                                                        )}
                                                    </div>


                                                    <small>
                                                        Submitted: {
                                                            new Date(
                                                                submission.submitted_at
                                                            ).toLocaleString()
                                                        }
                                                    </small>
                                                </div>
                                            )
                                        )
                                    )}
                                </div>
                            )}
                    </React.Fragment>
                ))}

                {!items.length && (
                    <Empty
                        title="No assignments yet"
                        text="Assignments for your courses will appear here."
                    />
                )}
            </div>
        </>
    );
}
