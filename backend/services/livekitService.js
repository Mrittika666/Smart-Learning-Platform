
const { AccessToken } = require('livekit-server-sdk');

const createParticipantToken = async ({
    roomName,
    participantIdentity,
    participantName
}) => {
    if (
        !process.env.LIVEKIT_API_KEY ||
        !process.env.LIVEKIT_API_SECRET
    ) {
        throw new Error('LiveKit credentials are missing.');
    }

    if (!roomName || !participantIdentity) {
        throw new Error('Room name and participant identity are required.');
    }

    const token = new AccessToken(
        process.env.LIVEKIT_API_KEY,
        process.env.LIVEKIT_API_SECRET,
        {
            identity: String(participantIdentity),
            name: participantName || String(participantIdentity),
            ttl: '10m'
        }
    );

    token.addGrant({
        roomJoin: true,
        room: roomName,
        canPublish: true,
        canSubscribe: true
    });

    return await token.toJwt();
};

module.exports = {
    createParticipantToken
};
