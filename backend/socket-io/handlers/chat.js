const { Message } = require('../../models/associations');

const chatHandler = (io, socket) => {
    socket.on('sendMessage', async ({ message }) => {
        try {
            if (!message) return;

            const newMessage = await Message.create({
                userId: socket.user.id,
                message,
            });
            io.emit('newMessage', newMessage);
        } catch (error) {
            console.error('Socket sendMessage error:', error);
        }
    });
};

module.exports = chatHandler;
