
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    GraduationCap,
    Mail,
    Lock,
    UserRound
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { ErrorMessage } from '../components/UI';

export default function Auth({ register = false }) {
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        role: 'student'
    });

    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const { login, register: createAccount } = useAuth();
    const navigate = useNavigate();

    function change(e) {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    }

    async function submit(e) {
        e.preventDefault();

        setError('');
        setBusy(true);

        try {
            if (register) {
                await createAccount(
                    form.name,
                    form.email,
                    form.password,
                    form.role
                );
            } else {
                await login(
                    form.email,
                    form.password
                );
            }

            navigate('/');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Authentication failed. Please check your details and try again.'
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="auth-page">

            {/* Left Section */}
            <div className="auth-art">

                <div className="auth-brand">
                    <GraduationCap />
                    LearnSpace
                </div>

                <div className="art-copy">

                    <span className="pill-light">
                        LEARN · GROW · ACHIEVE
                    </span>

                    <h1>
                        Your learning journey, <em>reimagined.</em>
                    </h1>

                    <p>
                        A smarter space to learn together, track progress,
                        and reach your goals.
                    </p>

                    <div className="art-stats">

                        <div>
                            <b>Learn</b>
                            <small>at your pace</small>
                        </div>

                        <div>
                            <b>Connect</b>
                            <small>with your class</small>
                        </div>

                        <div>
                            <b>Grow</b>
                            <small>every day</small>
                        </div>

                    </div>
                </div>

                <div className="art-orb orb-one" />
                <div className="art-orb orb-two" />

            </div>

            {/* Right Section */}
            <div className="auth-panel">

                <form
                    className="auth-form"
                    onSubmit={submit}
                >

                    <div className="eyebrow">
                        WELCOME TO LEARNSPACE
                    </div>

                    <h2>
                        {register
                            ? 'Create your account'
                            : 'Welcome back'}
                    </h2>

                    <p className="muted">
                        {register
                            ? 'Join your learning community today.'
                            : 'Sign in to continue your learning journey.'}
                    </p>

                    <ErrorMessage error={error} />

                    {/* Full Name */}
                    {register && (
                        <label>
                            Full name

                            <div className="field">
                                <UserRound size={17} />

                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Your name"
                                    value={form.name}
                                    onChange={change}
                                    required
                                />
                            </div>
                        </label>
                    )}

                    {/* Email */}
                    <label>
                        Email address

                        <div className="field">
                            <Mail size={17} />

                            <input
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={form.email}
                                onChange={change}
                                required
                            />
                        </div>
                    </label>

                    {/* Password */}
                    <label>
                        Password

                        <div className="field">
                            <Lock size={17} />

                            <input
                                type="password"
                                name="password"
                                placeholder="At least 6 characters"
                                value={form.password}
                                onChange={change}
                                required
                                minLength={6}
                            />
                        </div>
                    </label>

                    {/* Account Type */}
                    {register && (
                        <label>
                            Account type

                            <select
                                name="role"
                                value={form.role}
                                onChange={change}
                            >
                                <option value="student">
                                    Student
                                </option>

                                <option value="teacher">
                                    Teacher
                                </option>
                            </select>
                        </label>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="primary-btn full"
                        disabled={busy}
                    >
                        {busy
                            ? 'Please wait...'
                            : register
                                ? 'Create account'
                                : 'Sign in'}
                    </button>

                    {/* Switch Login / Register */}
                    <p className="auth-switch">

                        {register
                            ? 'Already have an account?'
                            : 'New to LearnSpace?'}

                        {' '}

                        <Link
                            to={register ? '/login' : '/register'}
                        >
                            {register
                                ? 'Sign in'
                                : 'Create an account'}
                        </Link>

                    </p>

                </form>

            </div>

        </div>
    );
}
