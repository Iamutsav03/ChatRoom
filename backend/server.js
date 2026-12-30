require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const app = express();
const server = http.createServer(app);

const db = require('./config/db');
require('./models/associations');
const initSocket = require('./socket-io');
const userRoutes = require('./routers/user.router');
const messageRoutes = require('./routers/message.router');
const groupRoutes = require('./routers/group.router');
const errorHandler = require('./middlewares/errorHandler');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/user', userRoutes);
app.use('/message', messageRoutes);
app.use('/group', groupRoutes);

app.use(errorHandler);

initSocket(server);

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