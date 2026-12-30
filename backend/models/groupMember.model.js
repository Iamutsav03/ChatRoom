const { DataTypes } = require('sequelize');
const db = require('../config/db');
const Group = require('./group.model');
const User = require('./user.model');

const GroupMember = db.define('GroupMembers', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    groupId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Group,
            key: 'id',
        },
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: User,
            key: 'id',
        },
    },
});

module.exports = GroupMember;
