const { Server } = require('socket.io');
const socketAuth = require('./middleware');
const chatHandler = require('./handlers/chat');
const personalChatHandler = require('./handlers/personalChat');
const groupChatHandler = require('./handlers/groupChat');

const initSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: '*',
        },
    });

    io.use(socketAuth);

    io.on('connection', (socket) => {
        console.log('User connected:', socket.id, 'User ID:', socket.user.id);

        chatHandler(io, socket);
        personalChatHandler(io, socket);
        groupChatHandler(io, socket);

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });

    return io;
};

module.exports = initSocket;
