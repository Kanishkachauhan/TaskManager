const express = require('express');
const { body } = require('express-validator');
const {
  getAllUsers, toggleUserStatus, changeUserRole, getPlatformStats, deleteUser,
} = require('../../controllers/adminController');
const { protect, authorize } = require('../../middleware/authMiddleware');
const { validate } = require('../../middleware/validateMiddleware');

const router = express.Router();
router.use(protect, authorize('admin')); // ALL admin routes: must be logged in + admin role

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only endpoints
 */

router.get('/stats', getPlatformStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.patch('/users/:id/role',
  [body('role').isIn(['user', 'admin']).withMessage('Role must be user or admin')],
  validate,
  changeUserRole
);
router.delete('/users/:id', deleteUser);

module.exports = router;
