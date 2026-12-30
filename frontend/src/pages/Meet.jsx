import React, { useEffect, useState } from 'react';

import { LiveKitRoom, RoomAudioRenderer } from '@livekit/components-react';
import '@livekit/components-styles';

import { Video, Plus, CalendarDays, Users, Play, Radio, LoaderCircle, RefreshCw, Copy } from 'lucide-react';

import MeetingRoom from './MeetingRoom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageTitle, Empty } from '../components/UI';


/* =====================================
   MAIN MEET PAGE
===================================== */

export default function Meet() {
    const { user } = useAuth();

    const isTeacher = user?.role === 'teacher';

    const [meetings, setMeetings] = useState([]);
    const [courses, setCourses] = useState([]);

    const [title, setTitle] = useState('');
    const [courseId, setCourseId] = useState('');
    const [scheduledAt, setScheduledAt] = useState('');

    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [starting, setStarting] = useState(null);
    const [joining, setJoining] = useState(null);

    const [activeConnection, setActiveConnection] = useState(null);

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const loadMeetings = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/meetings');

            setMeetings(response.data);

        } catch (err) {
            console.error('Meetings error:', err);

            setError(
                err.response?.data?.message ||
                'Could not load meetings.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMeetings();

        if (isTeacher) {
            api.get('/courses')
                .then(response => setCourses(response.data))
                .catch(err => {
                    console.error('Classrooms error:', err);

                    setError(
                        err.response?.data?.message ||
                        'Could not load your classrooms.'
                    );
                });
        }
    }, []);

    const createMeeting = async e => {
        e.preventDefault();

        if (!title.trim() || !courseId) {
            setError(
                'Please enter a meeting title and select a classroom.'
            );
            return;
        }

        try {
            setCreating(true);
            setError('');
            setMessage('');

            const payload = {
                title: title.trim(),
                course_id: Number(courseId),
                scheduled_at: scheduledAt
                    ? new Date(scheduledAt).toISOString()
                    : null
            };

            await api.post('/meetings', payload);

            setTitle('');
            setCourseId('');
            setScheduledAt('');

            setMessage('Meeting created successfully!');

            await loadMeetings();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Could not create meeting.'
            );
        } finally {
            setCreating(false);
        }
    };

    const startMeeting = async meeting => {
        try {
            setStarting(meeting.meeting_code);
            setError('');
            setMessage('');

            await api.patch(
                `/meetings/${meeting.meeting_code}/start`
            );

            setMessage('Meeting started successfully.');

            await loadMeetings();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Could not start meeting.'
            );
        } finally {
            setStarting(null);
        }
    };

    const joinMeeting = async meeting => {
        try {
            setJoining(meeting.meeting_code);
            setError('');
            setMessage('');

            const response = await api.post(
                `/meetings/${meeting.meeting_code}/token`
            );

            const {
                token,
                serverUrl,
                roomName
            } = response.data;

            if (!token || !serverUrl || !roomName) {
                throw new Error(
                    'Invalid LiveKit connection details from server.'
                );
            }

            setActiveConnection({
                token,
                serverUrl,
                roomName,
                meeting
            });

        } catch (err) {
            console.error('LiveKit join error:', err);

            setError(
                err.response?.data?.message ||
                err.message ||
                'Could not join meeting.'
            );
        } finally {
            setJoining(null);
        }
    };

    const handleDisconnected = reason => {
        console.log('Disconnect reason:', reason);
        setActiveConnection(null);
        setMessage(`You have left the meeting. (reason: ${reason ?? 'unknown'})`);
    };

    const handleRoomError = err => {
        console.error('LiveKit room error:', err);

        setError(
            err?.message ||
            'A video meeting connection error occurred.'
        );
    };

    const copyMeetingCode = async code => {
        try {
            await navigator.clipboard.writeText(code);
            setMessage('Meeting ID copied!');
        } catch {
            setError('Could not copy meeting ID.');
        }
    };

    const formatDate = date => {
        if (!date) return 'Instant meeting';

        return new Date(date).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    };


    /* =====================================
       ACTIVE VIDEO MEETING
    ===================================== */

    if (activeConnection) {
        return (
            <div className="meet-page meet-active-page">

                <LiveKitRoom
                    video={true}
                    audio={true}
                    token={activeConnection.token}
                    serverUrl={activeConnection.serverUrl}
                    connect={true}
                    onDisconnected={handleDisconnected}
                    onError={handleRoomError}
                >
                    <MeetingRoom
                        meeting={activeConnection.meeting}
                        roomName={activeConnection.roomName}
                        error={error}
                        onError={handleRoomError}
                    />

                    <RoomAudioRenderer />

                </LiveKitRoom>

            </div>
        );
    }


    /* =====================================
       MEETING DASHBOARD
    ===================================== */

    return (
        <div className="meet-page">

            <PageTitle
                eyebrow="LEARNSPACE VIDEO CONFERENCING"
                title="Meet"
                subtitle="Connect with your classroom through live video meetings."
            />

            <div className="panel meet-main-panel">

                <div className="panel-heading">

                    <div>
                        <h3>
                            <Video size={20} />
                            LearnSpace Meet
                        </h3>

                        <p>
                            {isTeacher
                                ? 'Create and manage your classroom meetings.'
                                : 'View and join your classroom meetings.'}
                        </p>
                    </div>

                    <span className="tag">
                        {isTeacher ? 'TEACHER' : 'STUDENT'}
                    </span>

                </div>

                {error && (
                    <div className="meet-message meet-error">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="meet-message meet-success">
                        {message}
                    </div>
                )}

                {isTeacher && (
                    <form
                        className="meet-form"
                        onSubmit={createMeeting}
                    >

                        <h3>
                            <Plus size={18} />
                            Create a meeting
                        </h3>

                        <div className="meet-field">
                            <label>Meeting title</label>

                            <input
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                placeholder="Example: Web Development Live Class"
                                required
                            />
                        </div>

                        <div className="meet-field">
                            <label>Select classroom</label>

                            <select
                                value={courseId}
                                onChange={e => setCourseId(e.target.value)}
                                required
                            >
                                <option value="">
                                    Select your classroom
                                </option>

                                {courses.map(course => (
                                    <option
                                        key={course.id}
                                        value={course.id}
                                    >
                                        {course.title}
                                    </option>
                                ))}
                            </select>

                            {!courses.length && (
                                <small>
                                    Create a classroom first in My Courses.
                                </small>
                            )}
                        </div>

                        <div className="meet-field">
                            <label>
                                Schedule date and time (Optional)
                            </label>

                            <input
                                type="datetime-local"
                                value={scheduledAt}
                                onChange={e => setScheduledAt(e.target.value)}
                            />

                            <small>
                                Leave empty to create an instant meeting.
                            </small>
                        </div>

                        <button
                            type="submit"
                            className="primary-btn"
                            disabled={creating || !courses.length}
                        >
                            {creating ? (
                                <>
                                    <LoaderCircle size={17} />
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <Video size={17} />
                                    {scheduledAt
                                        ? 'Schedule Meeting'
                                        : 'Create Instant Meeting'}
                                </>
                            )}
                        </button>

                    </form>
                )}

            </div>

            <section className="panel">

                <div className="panel-heading">

                    <div>
                        <h3>My Meetings</h3>

                        <p>
                            {isTeacher
                                ? 'Meetings created for your classrooms.'
                                : 'Meetings available in your enrolled classrooms.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadMeetings}
                        disabled={loading}
                        className="meet-secondary-button"
                    >
                        <RefreshCw size={15} />
                        Refresh
                    </button>

                </div>

                {loading ? (
                    <div className="meet-loading">
                        <LoaderCircle size={28} />
                        <p>Loading meetings...</p>
                    </div>
                ) : meetings.length ? (

                    <div className="meet-grid">

                        {meetings.map(meeting => (
                            <div
                                key={meeting.id}
                                className="meet-card"
                            >

                                <div className="meet-card-header">

                                    <span className={
                                        meeting.status === 'live'
                                            ? 'meet-status meet-status-live'
                                            : 'meet-status'
                                    }>
                                        {meeting.status === 'live'
                                            ? '● LIVE'
                                            : (meeting.status || 'scheduled').toUpperCase()}
                                    </span>

                                    <Video size={22} />

                                </div>

                                <h3>{meeting.title}</h3>

                                <div className="meet-meta">

                                    <span>
                                        <Users size={15} />
                                        {meeting.course_title}
                                    </span>

                                    <span>
                                        <CalendarDays size={15} />
                                        {formatDate(meeting.scheduled_at)}
                                    </span>

                                    <span>
                                        Teacher: {meeting.host_name}
                                    </span>

                                </div>

                                <div className="meet-id-box">

                                    <small>Meeting ID</small>

                                    <div>
                                        <strong>{meeting.meeting_code}</strong>

                                        <button
                                            type="button"
                                            className="meet-secondary-button"
                                            onClick={() =>
                                                copyMeetingCode(meeting.meeting_code)
                                            }
                                        >
                                            <Copy size={14} />
                                            Copy ID
                                        </button>
                                    </div>

                                </div>

                                {isTeacher &&
                                    meeting.status === 'scheduled' && (
                                        <button
                                            type="button"
                                            className="primary-btn"
                                            onClick={() => startMeeting(meeting)}
                                            disabled={
                                                starting === meeting.meeting_code
                                            }
                                        >
                                            <Play size={16} />

                                            {starting === meeting.meeting_code
                                                ? 'Starting...'
                                                : 'Start Meeting'}
                                        </button>
                                    )}

                                {meeting.status === 'live' && (
                                    <button
                                        type="button"
                                        className="primary-btn"
                                        onClick={() => joinMeeting(meeting)}
                                        disabled={
                                            joining === meeting.meeting_code
                                        }
                                    >
                                        {joining === meeting.meeting_code ? (
                                            <LoaderCircle size={16} />
                                        ) : (
                                            <Radio size={16} />
                                        )}

                                        {joining === meeting.meeting_code
                                            ? 'Connecting...'
                                            : 'Join Meeting'}
                                    </button>
                                )}

                                {meeting.status === 'ended' && (
                                    <p className="meet-ended">
                                        This meeting has ended.
                                    </p>
                                )}

                            </div>
                        ))}

                    </div>

                ) : (
                    <Empty
                        title="No meetings available"
                        text={
                            isTeacher
                                ? 'Create your first classroom meeting above.'
                                : 'Your teachers have not scheduled any meetings yet.'
                        }
                    />
                )}

            </section>

        </div>
    );
}