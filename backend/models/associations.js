const User = require('./user.model');
const Message = require('./message.model');
const Group = require('./group.model');
const GroupMember = require('./groupMember.model');

User.hasMany(Message, { foreignKey: 'userId' });
Message.belongsTo(User, { foreignKey: 'userId' });

Group.belongsToMany(User, {
    through: GroupMember,
    foreignKey: 'groupId',
    otherKey: 'userId',
});
User.belongsToMany(Group, {
    through: GroupMember,
    foreignKey: 'userId',
    otherKey: 'groupId',
});

module.exports = { User, Message, Group, GroupMember };
