
import React, { useEffect, useState, useRef } from 'react';
import { Send, MessageCircle } from 'lucide-react';
import { io } from 'socket.io-client';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
    PageTitle,
    Empty,
    ErrorMessage
} from '../components/UI';

export default function Chat() {
    const { user } = useAuth();

    const [courses, setCourses] = useState([]);
    const [course, setCourse] = useState('');
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const socket = useRef(null);
    const bottom = useRef(null);

    // Connect to chat server
    useEffect(() => {
        const newSocket = io(
            import.meta.env.VITE_SOCKET_URL ||
            'http://localhost:5000'
        );

        socket.current = newSocket;

        newSocket.on('connect_error', () => {
            setError('Unable to connect to the chat server.');
        });

        newSocket.on('new-message', newMessage => {
            setMessages(oldMessages => {
                if (oldMessages.some(m => m.id === newMessage.id)) {
                    return oldMessages;
                }

                return [...oldMessages, newMessage];
            });
        });

        return () => {
            newSocket.disconnect();
        };
    }, []);

    // Load available courses
    useEffect(() => {
        async function loadCourses() {
            try {
                const response = await api.get('/courses');

                setCourses(response.data);

                if (response.data.length > 0) {
                    setCourse(String(response.data[0].id));
                }
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Could not load courses.'
                );
            }
        }

        loadCourses();
    }, []);

    // Load messages when course changes
    useEffect(() => {
        if (!course) return;

        async function loadMessages() {
            setLoading(true);
            setError('');

            try {
                const response = await api.get(`/chat/${course}`);
                setMessages(response.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Could not load chat messages.'
                );
            } finally {
                setLoading(false);
            }
        }

        loadMessages();

        socket.current?.emit('join-course', course);
    }, [course]);

    // Scroll to latest message
    useEffect(() => {
        bottom.current?.scrollIntoView({
            behavior: 'smooth'
        });
    }, [messages]);

    // Send message
    function send(e) {
        e.preventDefault();

        if (!message.trim() || !course || !socket.current) {
            return;
        }

        setError('');

        socket.current.emit('send-message', {
            courseId: Number(course),
            userId: user.id,
            message: message.trim()
        });

        setMessage('');
    }

    return (
        <>
            <PageTitle
                eyebrow="CLASSROOM COMMUNITY"
                title="Class Chat"
                subtitle="Connect and exchange ideas with your classmates."
            />

            <ErrorMessage error={error} />

            {courses.length > 0 ? (
                <section className="panel chat-panel">

                    <div className="chat-head">

                        <div className="chat-heading">

                            <div className="announce-icon">
                                <MessageCircle />
                            </div>

                            <div>
                                <b>Course discussion</b>
                                <small>
                                    Messages are shared with this classroom
                                </small>
                            </div>

                        </div>

                        <select
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                        >
                            {courses.map(c => (
                                <option
                                    key={c.id}
                                    value={String(c.id)}
                                >
                                    {c.title}
                                </option>
                            ))}
                        </select>

                    </div>

                    <div className="messages">

                        {loading ? (
                            <p>Loading messages...</p>
                        ) : messages.length > 0 ? (

                            messages.map(m => (
                                <div
                                    className={
                                        Number(m.sender_id) === Number(user.id)
                                            ? 'message own'
                                            : 'message'
                                    }
                                    key={m.id}
                                >

                                    <div className="message-avatar">
                                        {m.sender_name?.[0]?.toUpperCase() || '?'}
                                    </div>

                                    <div className="message-content">

                                        <small>
                                            {m.sender_name}
                                            {' · '}
                                            {new Date(
                                                m.created_at
                                            ).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </small>

                                        <div className="bubble">
                                            {m.message}
                                        </div>

                                    </div>

                                </div>
                            ))

                        ) : (
                            <Empty
                                title="Start the conversation"
                                text="Send the first message to your classroom."
                            />
                        )}

                        <div ref={bottom} />

                    </div>

                    <form
                        className="chat-compose"
                        onSubmit={send}
                    >

                        <input
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            placeholder="Write a message..."
                            disabled={!course}
                        />

                        <button
                            type="submit"
                            className="primary-btn"
                            aria-label="Send message"
                            disabled={!message.trim()}
                        >
                            <Send size={17} />
                        </button>

                    </form>

                </section>
            ) : (
                <Empty
                    title="No classroom available"
                    text="Join a course or create one before opening its chat."
                />
            )}
        </>
    );
}
