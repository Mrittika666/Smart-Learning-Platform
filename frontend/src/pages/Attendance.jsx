
import React, { useEffect, useState } from 'react';
import {
    CalendarCheck,
    CheckCircle2,
    XCircle
} from 'lucide-react';

import api from '../services/api';
import { PageTitle, Empty, ErrorMessage } from '../components/UI';

export default function Attendance() {
    const [rows, setRows] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadAttendance() {
            try {
                const response = await api.get('/attendance');
                setRows(response.data);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load attendance records.'
                );
            } finally {
                setLoading(false);
            }
        }

        loadAttendance();
    }, []);

    const present = rows.filter(
        record => record.status === 'present'
    ).length;

    const absent = rows.filter(
        record => record.status === 'absent'
    ).length;

    const percentage = rows.length
        ? Math.round((present / rows.length) * 100)
        : 0;

    return (
        <>
            <PageTitle
                eyebrow="YOUR RECORDS"
                title="Attendance"
                subtitle="Review your attendance record across enrolled courses."
            />

            <ErrorMessage error={error} />

            <div className="stat-grid">

                <div className="stat-card">
                    <div className="stat-icon green">
                        <CalendarCheck />
                    </div>

                    <div>
                        <small>Overall attendance</small>
                        <strong>{percentage}%</strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon blue">
                        <CheckCircle2 />
                    </div>

                    <div>
                        <small>Present days</small>
                        <strong>{present}</strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon orange">
                        <XCircle />
                    </div>

                    <div>
                        <small>Absent days</small>
                        <strong>{absent}</strong>
                    </div>
                </div>

            </div>

            <section className="panel table-panel">

                <div className="panel-heading">
                    <div>
                        <h3>Attendance history</h3>
                        <p>Your latest recorded sessions</p>
                    </div>
                </div>

                {loading ? (
                    <p>Loading attendance records...</p>
                ) : rows.length > 0 ? (

                    <table>
                        <thead>
                            <tr>
                                <th>Course</th>
                                <th>Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {rows.map(record => (
                                <tr key={record.id}>
                                    <td>{record.course_title}</td>

                                    <td>
                                        {new Date(
                                            record.class_date
                                        ).toLocaleDateString()}
                                    </td>

                                    <td>
                                        <span
                                            className={`attendance-status ${record.status}`}
                                        >
                                            {record.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                ) : (
                    <Empty
                        title="No attendance records"
                        text="Your teacher's attendance records will appear here."
                    />
                )}

            </section>
        </>
    );
}
