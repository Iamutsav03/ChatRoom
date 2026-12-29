const Message = require('../models/message.model');
const responseHandler = require('../utils/responseHandler');

const sendMessage = async (req, res, next) => {
    try {
        const { userId, message } = req.body;

        if (!userId || !message) {
            return responseHandler(res, 400, 'userId and message are required');
        }

        const newMessage = await Message.create({
            userId,
            message,
        });

        return responseHandler(res, 201, 'Message sent successfully', newMessage);
    } catch (error) {
        next(error);
    }
};

const getMessages = async (req, res, next) => {
    try {
        const messages = await Message.findAll({
            attributes: ['id', 'userId', 'message', 'createdAt'],
            order: [['createdAt', 'ASC']],
        });

        return responseHandler(res, 200, 'Messages fetched successfully', messages);
    } catch (error) {
        next(error);
    }
};

module.exports = { sendMessage, getMessages };
