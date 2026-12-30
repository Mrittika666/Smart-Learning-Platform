import React, { useEffect, useRef, useState } from 'react';
import { useRoomContext, useTracks, useLocalParticipant, useParticipants, VideoTrack } from '@livekit/components-react';
import { Track, RoomEvent, Room } from 'livekit-client';
import { Mic, MicOff, Video, VideoOff, MessageSquare, PhoneOff, MonitorUp, Smile, MoreHorizontal, Hand, Captions, Info, Circle, Link, Users, Pin, X, Send, Paperclip } from 'lucide-react';

const enc = new TextEncoder(), dec = new TextDecoder();
const nameOf = p => p?.name || p?.identity || 'Participant';
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function Btn({ icon: Icon, label, onClick, tone = '', badge }) {
    return (
        <button type="button" className={`mr-btn ${tone}`} onClick={onClick}>
            <i><Icon size={19} />{badge > 0 && <b>{badge}</b>}</i>
            <span>{label}</span>
        </button>
    );
}

function Tile({ item, hand, host, pinned, onPin, big }) {
    const p = item.participant;
    const share = item.source === Track.Source.ScreenShare;
    const live = item.publication && !item.publication.isMuted;
    return (
        <div className={`mr-tile ${big ? 'big' : ''} ${p.isSpeaking ? 'speaking' : ''} ${p.isLocal && !share ? 'mirror' : ''}`}>
            {live ? <VideoTrack trackRef={item} className={share ? 'share' : ''} />
                : <div className="mr-avatar">{nameOf(p)[0].toUpperCase()}</div>}
            <button type="button" className="mr-pin" onClick={onPin} aria-label="Pin video">
                <Pin size={13} />{pinned && ' Pinned'}
            </button>
            {host && <em className="mr-host">Host</em>}
            {hand && <em className="mr-hand">✋</em>}
            <span className="mr-name">{p.isLocal ? 'You' : nameOf(p)}{share && ' (screen)'}</span>
            <span className="mr-micstate">{p.isMicrophoneEnabled ? <Mic size={14} /> : <MicOff size={14} />}</span>
        </div>
    );
}

export default function MeetingRoom({ meeting, roomName, error, onError }) {
    const room = useRoomContext();
    const participants = useParticipants();
    const { localParticipant: me, isMicrophoneEnabled: micOn, isCameraEnabled: camOn, isScreenShareEnabled: sharing } = useLocalParticipant();
    const tracks = useTracks([
        { source: Track.Source.Camera, withPlaceholder: true },
        { source: Track.Source.ScreenShare, withPlaceholder: false }
    ], { onlySubscribed: false });

    const [panel, setPanel] = useState('');          // chat | people | info
    const [menu, setMenu] = useState('');            // react | more
    const [messages, setMessages] = useState([]);
    const [unread, setUnread] = useState(0);
    const [text, setText] = useState('');
    const [to, setTo] = useState('');
    const [hands, setHands] = useState({});
    const [reactions, setReactions] = useState([]);
    const [captionsOn, setCaptionsOn] = useState(false);
    const [caption, setCaption] = useState('');
    const [pinned, setPinned] = useState('');
    const [recording, setRecording] = useState(false);
    const [note, setNote] = useState('');
    const [devices, setDevices] = useState({ audioinput: [], videoinput: [] });
    const panelRef = useRef(panel), recorder = useRef(null), captionTimer = useRef(), root = useRef();
    panelRef.current = panel;

    useEffect(() => {
        const original = room.disconnect.bind(room);
        room.disconnect = (...args) => {
            console.trace('disconnect called');
            return original(...args);
        };
    }, [room]);

    const flash = msg => { setNote(msg); setTimeout(() => setNote(''), 4000); };
    const run = async (fn, what) => {
        try { await fn(); }
        catch (e) {
            console.error(what, e);
            const why = e.name === 'NotAllowedError' ? 'permission blocked, allow it from the address bar'
                : e.name === 'NotReadableError' ? 'device is being used by another app or tab'
                    : e.name === 'NotFoundError' ? 'no device found' : e.message;
            flash(`${what}: ${why}`);
        }
    };
    const publish = (data, identity) => run(() => me.publishData(enc.encode(JSON.stringify(data)),
        { reliable: true, destinationIdentities: identity ? [identity] : undefined }), 'Could not send');

    const addMessage = m => {
        setMessages(list => [...list, { ...m, time: now() }]);
        if (!m.mine && panelRef.current !== 'chat') setUnread(n => n + 1);
    };
    const react = (emoji, who) => {
        const id = Math.random();
        setReactions(list => [...list, { id, emoji, who }]);
        setTimeout(() => setReactions(list => list.filter(r => r.id !== id)), 3000);
    };
    const showCaption = line => {
        setCaption(line);
        clearTimeout(captionTimer.current);
        captionTimer.current = setTimeout(() => setCaption(''), 4000);
    };

    useEffect(() => {
        const receive = (payload, p) => {
            let d;
            try { d = JSON.parse(dec.decode(payload)); } catch { return; }
            if (d.t === 'chat') addMessage({ from: nameOf(p), text: d.text, private: d.private });
            if (d.t === 'react') react(d.emoji, nameOf(p));
            if (d.t === 'hand') setHands(h => ({ ...h, [p.identity]: d.up }));
            if (d.t === 'cap') showCaption(`${nameOf(p)}: ${d.text}`);
        };
        room.on(RoomEvent.DataReceived, receive);
        room.registerByteStreamHandler?.('files', async (reader, { identity }) => {
            const chunks = await reader.readAll();
            const url = URL.createObjectURL(new Blob(chunks, { type: reader.info.mimeType }));
            addMessage({ from: nameOf(room.getParticipantByIdentity(identity)), file: reader.info.name, url });
        });
        return () => {
            room.off(RoomEvent.DataReceived, receive);
            room.unregisterByteStreamHandler?.('files');
            if (recorder.current?.state === 'recording') recorder.current.stop();
        };
    }, [room]);

    // late joiners ko raised hand dikhane ke liye
    useEffect(() => {
        if (hands[me.identity]) publish({ t: 'hand', up: true });
    }, [participants.length]);

    // captions: har speaker apni speech text karke bhejta hai
    useEffect(() => {
        if (!captionsOn || !micOn) return;
        const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Speech) { flash('Captions need Chrome or Edge'); return; }
        const rec = new Speech();
        let active = true;
        rec.continuous = true;
        rec.lang = 'en-IN';
        rec.onresult = e => {
            const line = e.results[e.results.length - 1][0].transcript;
            showCaption(`You: ${line}`);
            publish({ t: 'cap', text: line });
        };
        rec.onerror = e => { if (e.error === 'not-allowed') active = false; };
        rec.onend = () => { if (active) rec.start(); };
        rec.start();
        return () => { active = false; rec.stop(); };
    }, [captionsOn, micOn]);

    const toggleRecording = () => run(async () => {
        if (recording) return recorder.current.stop();
        const screen = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true, preferCurrentTab: true });
        const mic = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
        const ctx = new AudioContext(), mix = ctx.createMediaStreamDestination();
        [screen, mic].forEach(s => s?.getAudioTracks().length && ctx.createMediaStreamSource(s).connect(mix));
        const media = new MediaRecorder(new MediaStream([...screen.getVideoTracks(), ...mix.stream.getTracks()]));
        const chunks = [];
        media.ondataavailable = e => chunks.push(e.data);
        media.onstop = () => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(new Blob(chunks, { type: media.mimeType }));
            a.download = `${meeting.title}.webm`;
            a.click();
            [screen, mic].forEach(s => s?.getTracks().forEach(t => t.stop()));
            ctx.close();
            setRecording(false);
        };
        screen.getVideoTracks()[0].onended = () => media.state === 'recording' && media.stop();
        media.start();
        recorder.current = media;
        setRecording(true);
    }, 'Recording failed');

    const send = e => {
        e.preventDefault();
        if (!text.trim()) return;
        publish({ t: 'chat', text: text.trim(), private: !!to }, to);
        addMessage({ from: 'You', text: text.trim(), mine: true, private: !!to });
        setText('');
    };
    const sendFile = e => {
        const file = e.target.files[0];
        e.target.value = '';
        if (!file) return;
        if (file.size > 10e6) return flash('File must be under 10 MB');
        run(async () => {
            await me.sendFile(file, { topic: 'files', mimeType: file.type, destinationIdentities: to ? [to] : undefined });
            addMessage({ from: 'You', file: file.name, url: URL.createObjectURL(file), mine: true, private: !!to });
        }, 'File not sent');
    };

    const toggleHand = () => {
        const up = !hands[me.identity];
        setHands(h => ({ ...h, [me.identity]: up }));
        publish({ t: 'hand', up });
    };
    const openPanel = name => { setPanel(p => (p === name ? '' : name)); setMenu(''); if (name === 'chat') setUnread(0); };
    const openMore = async () => {
        setMenu(m => (m === 'more' ? '' : 'more'));
        const [audioinput, videoinput] = await Promise.all(['audioinput', 'videoinput'].map(k => Room.getLocalDevices(k, false)));
        setDevices({ audioinput, videoinput });
    };
    const copyInvite = () => run(async () => {
        await navigator.clipboard.writeText(`Join "${meeting.title}" on LearnSpace (${window.location.origin}). Meeting ID: ${meeting.meeting_code}`);
        flash('Invite copied');
    }, 'Could not copy');
    const leave = () => run(async () => {
        try { await room.disconnect(); } catch (e) { onError(e); }
    }, 'Could not leave');

    const key = t => `${t.participant.identity}-${t.source}`;
    const main = tracks.find(t => key(t) === pinned)
        || tracks.find(t => t.source === Track.Source.ScreenShare)
        || tracks.find(t => !t.participant.isLocal) || tracks[0];
    const tile = (t, big) => (
        <Tile key={key(t)} item={t} big={big} hand={hands[t.participant.identity]}
            host={t.participant.name === meeting.host_name}
            pinned={pinned === key(t)} onPin={() => setPinned(pinned === key(t) ? '' : key(t))} />
    );

    return (
        <div className="mr" ref={root}>
            <header>
                <strong>{meeting.title}</strong>
                <button type="button" onClick={() => openPanel('people')}><Users size={15} /> {participants.length} participants</button>
                <button type="button" onClick={copyInvite}><Link size={15} /> Share invite</button>
            </header>

            <div className="mr-body">
                <div className="mr-stage">
                    {main && tile(main, true)}
                    <div className="mr-strip">{tracks.filter(t => t !== main).map(t => tile(t))}</div>
                    <div className="mr-reactions">{reactions.map(r => <span key={r.id}>{r.emoji}<small>{r.who}</small></span>)}</div>
                    {captionsOn && caption && <p className="mr-caption">{caption}</p>}
                </div>

                {panel && (
                    <aside>
                        <div className="mr-aside-head">
                            <h3>{{ chat: 'Chat', people: 'Participants', info: 'Meeting details' }[panel]}</h3>
                            <button type="button" onClick={() => setPanel('')} aria-label="Close"><X size={18} /></button>
                        </div>

                        {panel === 'people' && participants.map(p => (
                            <div className="mr-person" key={p.identity}>
                                <span>{nameOf(p)}{p.isLocal && ' (you)'} {hands[p.identity] && '✋'}</span>
                                <span>{p.isMicrophoneEnabled ? <Mic size={15} /> : <MicOff size={15} />} {p.isCameraEnabled ? <Video size={15} /> : <VideoOff size={15} />}</span>
                            </div>
                        ))}

                        {panel === 'info' && (
                            <dl>
                                <dt>Meeting ID</dt><dd>{meeting.meeting_code}</dd>
                                <dt>Room</dt><dd>{roomName}</dd>
                                <dt>Classroom</dt><dd>{meeting.course_title}</dd>
                                <dt>Host</dt><dd>{meeting.host_name}</dd>
                            </dl>
                        )}

                        {panel === 'chat' && (
                            <>
                                <div className="mr-messages">
                                    {messages.map((m, i) => (
                                        <div key={i} className="mr-msg">
                                            <small>{m.from}{m.private && ' (private)'} · {m.time}</small>
                                            {m.file ? <a href={m.url} download={m.file}>📄 {m.file}</a> : <p>{m.text}</p>}
                                        </div>
                                    ))}
                                </div>
                                <label className="mr-to">To:
                                    <select value={to} onChange={e => setTo(e.target.value)}>
                                        <option value="">Everyone</option>
                                        {participants.filter(p => !p.isLocal).map(p => <option key={p.identity} value={p.identity}>{nameOf(p)}</option>)}
                                    </select>
                                </label>
                                <form onSubmit={send}>
                                    <input value={text} onChange={e => setText(e.target.value)} placeholder="Type your message..." />
                                    <label aria-label="Attach file"><Paperclip size={17} /><input type="file" hidden onChange={sendFile} /></label>
                                    <button type="submit" aria-label="Send"><Send size={17} /></button>
                                </form>
                            </>
                        )}
                    </aside>
                )}
            </div>

            {(note || error) && <div className="mr-note" role="alert">{note || error}</div>}

            <footer>
                <Btn icon={Circle} label={recording ? 'Stop recording' : 'Record'} tone={recording ? 'rec' : ''} onClick={toggleRecording} />
                <div className="mr-center">
                    <Btn icon={camOn ? Video : VideoOff} label={camOn ? 'Stop video' : 'Start video'} tone={camOn ? '' : 'off'} onClick={() => run(() => me.setCameraEnabled(!camOn), 'Camera')} />
                    <Btn icon={micOn ? Mic : MicOff} label={micOn ? 'Mute' : 'Unmute'} tone={micOn ? '' : 'off'} onClick={() => run(() => me.setMicrophoneEnabled(!micOn), 'Microphone')} />
                    <Btn icon={MessageSquare} label="Chat" badge={unread} tone={panel === 'chat' ? 'on' : ''} onClick={() => openPanel('chat')} />
                    <Btn icon={PhoneOff} label="Leave" tone="leave" onClick={leave} />
                    <Btn icon={MonitorUp} label={sharing ? 'Stop share' : 'Share screen'} tone={sharing ? 'on' : ''} onClick={() => run(() => me.setScreenShareEnabled(!sharing), 'Screen share')} />
                    <Btn icon={Smile} label="Reaction" onClick={() => setMenu(m => (m === 'react' ? '' : 'react'))} />
                    <Btn icon={MoreHorizontal} label="More" onClick={openMore} />
                </div>
                <div className="mr-right">
                    <Btn icon={Hand} label={hands[me.identity] ? 'Lower hand' : 'Raise hand'} tone={hands[me.identity] ? 'on' : ''} onClick={toggleHand} />
                    <Btn icon={Captions} label="Caption" tone={captionsOn ? 'on' : ''} onClick={() => setCaptionsOn(v => !v)} />
                    <Btn icon={Info} label="Detail" tone={panel === 'info' ? 'on' : ''} onClick={() => openPanel('info')} />
                </div>

                {menu === 'react' && (
                    <div className="mr-menu row">
                        {['👍', '👏', '❤️', '😂', '😮', '🎉'].map(e => (
                            <button type="button" key={e} onClick={() => { react(e, 'You'); publish({ t: 'react', emoji: e }); setMenu(''); }}>{e}</button>
                        ))}
                    </div>
                )}
                {menu === 'more' && (
                    <div className="mr-menu">
                        {Object.entries(devices).map(([kind, list]) => (
                            <label key={kind}>{kind === 'audioinput' ? 'Microphone' : 'Camera'}
                                <select defaultValue={room.getActiveDevice(kind)} onChange={e => run(() => room.switchActiveDevice(kind, e.target.value), 'Device')}>
                                    {list.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || 'Default'}</option>)}
                                </select>
                            </label>
                        ))}
                        <button type="button" onClick={() => run(() => document.fullscreenElement ? document.exitFullscreen() : root.current.requestFullscreen(), 'Fullscreen')}>Toggle full screen</button>
                    </div>
                )}
            </footer>
        </div>
    );
}