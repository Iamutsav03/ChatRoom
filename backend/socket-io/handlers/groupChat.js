const { Message } = require('../../models/associations');

const groupChatHandler = (io, socket) => {
    socket.on('join_group', (groupId) => {
        if (!groupId) return;
        const room = `group_${groupId}`;
        socket.join(room);
        console.log(`User ${socket.user.id} joined group room: ${room}`);
    });

    socket.on('group_message', async ({ groupId, message }) => {
        try {
            if (!groupId || !message) return;

            const newMessage = await Message.create({
                userId: socket.user.id,
                message,
            });

            const room = `group_${groupId}`;
            io.to(room).emit('group_message', {
                ...newMessage.toJSON(),
                groupId,
            });
        } catch (error) {
            console.error('Socket group_message error:', error);
        }
    });
};

module.exports = groupChatHandler;
