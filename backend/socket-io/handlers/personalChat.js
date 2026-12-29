const { Message } = require('../../models/associations');

const personalChatHandler = (io, socket) => {
    socket.on('join_room', (room) => {
        if (!room) return;
        socket.join(room);
        console.log(`User ${socket.user.id} joined room: ${room}`);
    });

    socket.on('new_message', async ({ room, message }) => {
        try {
            if (!room || !message) return;

            const newMessage = await Message.create({
                userId: socket.user.id,
                message,
            });

            io.to(room).emit('new_message', newMessage);
        } catch (error) {
            console.error('Socket new_message error:', error);
        }
    });
};

module.exports = personalChatHandler;
