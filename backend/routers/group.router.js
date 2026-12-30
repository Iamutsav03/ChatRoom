const express = require('express');
const router = express.Router();

const { createGroup, getUserGroups } = require('../controllers/group.controller');

router.post('/create', createGroup);
router.get('/:userId', getUserGroups);

module.exports = router;
