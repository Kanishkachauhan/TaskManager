const User = require('../models/User');
const Task = require('../models/Task');
const { sendSuccess, sendError } = require('../utils/response');

// Get all users
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const filter = {};
    if (role) filter.role = role;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(filter).sort('-createdAt').skip(skip).limit(parseInt(limit)),
      User.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Users fetched.', {
      users,
      pagination: { total, page: parseInt(page), limit: parseInt(limit) },
    });
  } catch (err) {
    next(err);
  }
};

// Toggle user active status
const toggleUserStatus = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return sendError(res, 400, 'You cannot deactivate your own account.');
    }
    const user = await User.findById(req.params.id);
    if (!user) return sendError(res, 404, 'User not found.');

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    return sendSuccess(res, 200, `User ${user.isActive ? 'activated' : 'deactivated'}.`, { user });
  } catch (err) {
    next(err);
  }
};

// Promote user to admin
const changeUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return sendError(res, 400, 'Role must be user or admin.');
    }
    const user = await User.findByIdAndUpdate(
      req.params.id, { role }, { new: true }
    );
    if (!user) return sendError(res, 404, 'User not found.');
    return sendSuccess(res, 200, 'User role updated.', { user });
  } catch (err) {
    next(err);
  }
};

// Platform-wide stats
const getPlatformStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, adminCount, tasksByStatus] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      User.countDocuments({ role: 'admin' }),
      Task.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    return sendSuccess(res, 200, 'Platform stats fetched.', {
      stats: {
        totalUsers,
        totalTasks,
        adminCount,
        tasksByStatus: tasksByStatus.reduce((acc, s) => {
          acc[s._id] = s.count;
          return acc;
        }, {}),
      },
    });
  } catch (err) {
    next(err);
  }
};

// Delete any user (admin only)
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return sendError(res, 400, 'You cannot delete your own account.');
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return sendError(res, 404, 'User not found.');
    await Task.deleteMany({ owner: req.params.id });
    return sendSuccess(res, 200, 'User and their tasks deleted.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, toggleUserStatus, changeUserRole, getPlatformStats, deleteUser };
