const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
    },
});

const db = require('./config/db');
const { Message } = require('./models/associations');
const userRoutes = require('./routers/user.router');
const messageRoutes = require('./routers/message.router');
const errorHandler = require('./middlewares/errorHandler');
const socketAuth = require('./middlewares/socketAuth');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/user', userRoutes);
app.use('/message', messageRoutes);

app.use(errorHandler);

io.use(socketAuth);

io.on('connection', (socket) => {
    console.log('User connected:', socket.id, 'User ID:', socket.user.id);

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

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const startserver = async () => {

    try {
        await db.authenticate();
        await db.sync();

        const PORT = process.env.PORT || 3000;
        server.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        })
    } catch (error) {
        console.error('Error starting server:', error);
    }
}
if (require.main === module) {
    startserver();
}