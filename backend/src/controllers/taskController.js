const Task = require('../models/Task');
const { sendSuccess, sendError } = require('../utils/response');

// ─── Create Task ──────────────────────────────────────────────────────────────
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, tags } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      tags,
      owner: req.user._id,
    });

    return sendSuccess(res, 201, 'Task created successfully.', { task });
  } catch (err) {
    next(err);
  }
};

// ─── Get All Tasks (with filter, sort, pagination) ────────────────────────────
const getTasks = async (req, res, next) => {
  try {
    const {
      status, priority, page = 1, limit = 10, sort = '-createdAt', search,
    } = req.query;

    const filter = { owner: req.user._id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(sort).skip(skip).limit(parseInt(limit)),
      Task.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Tasks fetched.', {
      tasks,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Get Single Task ──────────────────────────────────────────────────────────
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
    if (!task) return sendError(res, 404, 'Task not found.');
    return sendSuccess(res, 200, 'Task fetched.', { task });
  } catch (err) {
    next(err);
  }
};

// ─── Update Task ──────────────────────────────────────────────────────────────
const updateTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, tags } = req.body;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { title, description, status, priority, dueDate, tags },
      { new: true, runValidators: true }
    );

    if (!task) return sendError(res, 404, 'Task not found or not authorized.');
    return sendSuccess(res, 200, 'Task updated.', { task });
  } catch (err) {
    next(err);
  }
};

// ─── Delete Task ──────────────────────────────────────────────────────────────
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!task) return sendError(res, 404, 'Task not found or not authorized.');
    return sendSuccess(res, 200, 'Task deleted.');
  } catch (err) {
    next(err);
  }
};

// ─── Stats (summary for dashboard) ───────────────────────────────────────────
const getStats = async (req, res, next) => {
  try {
    const ownerId = req.user._id;
    const [total, todo, inProgress, done, high] = await Promise.all([
      Task.countDocuments({ owner: ownerId }),
      Task.countDocuments({ owner: ownerId, status: 'todo' }),
      Task.countDocuments({ owner: ownerId, status: 'in-progress' }),
      Task.countDocuments({ owner: ownerId, status: 'done' }),
      Task.countDocuments({ owner: ownerId, priority: 'high', status: { $ne: 'done' } }),
    ]);

    return sendSuccess(res, 200, 'Stats fetched.', {
      stats: { total, todo, inProgress, done, highPriority: high },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask, getStats };
