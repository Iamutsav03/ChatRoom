const jwt = require('jsonwebtoken');

const socketAuth = (socket, next) => {
    const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(' ')[1];

    if (!token) {
        return next(new Error('Authentication error: Token required'));
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || 'your_jwt_secret'
        );
        socket.user = decoded; // { id, email }
        next();
    } catch (error) {
        next(new Error('Authentication error: Invalid token'));
    }
};

module.exports = socketAuth;
