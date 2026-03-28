const express = require('express');
const { protect } = require('../../middleware/authMiddleware');
const { sendSuccess } = require('../../utils/response');
const User = require('../../models/User');

const router = express.Router();
router.use(protect);

// Get user by ID (for profile viewing)
router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('name email role createdAt');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    return sendSuccess(res, 200, 'User fetched.', { user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
