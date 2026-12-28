const express = require('express');
const app = express();

const db = require('./config/db');
const userRoutes = require('./routers/user.router');
const errorHandler = require('./middlewares/errorHandler');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/user', userRoutes);

app.use(errorHandler);

const startserver = async () => {

    try {
        await db.authenticate();
        await db.sync();

        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        })
    } catch (error) {
        console.error('Error starting server:', error);
    }
}
if (require.main === module) {
    startserver();
}