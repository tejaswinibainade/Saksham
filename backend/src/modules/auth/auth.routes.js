const express = require('express');

const authenticate = require('../../middleware/auth.middleware');

const {
  verifyToken,
  getMe,
  selectRole,
} = require('./auth.controller');

const router = express.Router();

router.post('/verify-token', authenticate, verifyToken);

router.get('/me', authenticate, getMe);

router.patch('/select-role', authenticate, selectRole);

module.exports = router;