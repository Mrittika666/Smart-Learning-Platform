
import React from 'react';

export function PageTitle({ eyebrow, title, subtitle, action }) {
    return (
        <div className="page-title">
            <div>
                <div className="eyebrow">{eyebrow}</div>
                <h1>{title}</h1>
                <p>{subtitle}</p>
            </div>

            {action}
        </div>
    );
}

export function Empty({
    title = 'Nothing here yet',
    text = 'Your information will appear here once it is available.'
}) {
    return (
        <div className="empty">
            <div className="empty-icon">✦</div>
            <b>{title}</b>
            <p>{text}</p>
        </div>
    );
}

export function ErrorMessage({ error }) {
    return error ? (
        <div className="error-box">
            {error}
        </div>
    ) : null;
}
