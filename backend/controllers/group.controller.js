const { Group, GroupMember, User } = require('../models/associations');
const responseHandler = require('../utils/responseHandler');

const createGroup = async (req, res, next) => {
    try {
        const { name, createdBy, members = [] } = req.body;

        if (!name || !createdBy) {
            return responseHandler(res, 400, 'name and createdBy are required');
        }

        const group = await Group.create({ name, createdBy });

        const uniqueMembers = [...new Set([createdBy, ...members])];
        const memberRows = uniqueMembers.map((userId) => ({
            groupId: group.id,
            userId,
        }));
        await GroupMember.bulkCreate(memberRows);

        return responseHandler(res, 201, 'Group created successfully', group);
    } catch (error) {
        next(error);
    }
};

const getUserGroups = async (req, res, next) => {
    try {
        const { userId } = req.params;

        const user = await User.findByPk(userId, {
            include: [
                {
                    model: Group,
                    through: { attributes: [] },
                },
            ],
        });

        if (!user) {
            return responseHandler(res, 404, 'User not found');
        }

        return responseHandler(res, 200, 'Groups fetched successfully', user.Groups);
    } catch (error) {
        next(error);
    }
};

module.exports = { createGroup, getUserGroups };
