const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const User = require('../models/user.model');
const responseHandler = require('../utils/responseHandler');

const registerUser = async (req, res, next) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !phone || !password) {
            return responseHandler(res, 400, 'All fields are required');
        }

        const existingUser = await User.findOne({
            where: {
                [Op.or]: [{ email }, { phone }],
            },
        });

        if (existingUser) {
            return responseHandler(res, 409, 'User with this email or phone already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            phone,
            password: hashedPassword,
        });

        return responseHandler(res, 201, 'User registered successfully', {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone,
        });
    } catch (error) {
        next(error);
    }
};

const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return responseHandler(res, 400, 'Email and password are required');
        }

        const user = await User.findOne({ where: { email } });

        if (!user) {
            return responseHandler(res, 401, 'Invalid email or password');
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return responseHandler(res, 401, 'Invalid email or password');
        }

        const token = jwt.sign(
            { id: user.id},
            process.env.JWT_SECRET || 'your_jwt_secret',
            { expiresIn: '7d' }
        );

        return responseHandler(res, 200, 'Login successful', {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { registerUser, loginUser };
