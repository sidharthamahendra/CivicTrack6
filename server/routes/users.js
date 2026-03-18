const express = require('express');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Get current user
router.get('/me', protect, (req, res) => {
  res.json(req.user);
});

module.exports = router;
