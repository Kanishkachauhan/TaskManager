import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Filter, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../../components/ui/Navbar';
import TaskCard from '../../components/tasks/TaskCard';
import TaskForm from '../../components/tasks/TaskForm';
import { tasksAPI } from '../../utils/tasksAPI';

const STATUSES = ['', 'todo', 'in-progress', 'done'];
const PRIORITIES = ['', 'low', 'medium', 'high'];

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [searchInput, setSearchInput] = useState('');

  const fetchTasks = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 9, ...filters };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const res = await tasksAPI.getAll(params);
      setTasks(res.data.data.tasks);
      setPagination(res.data.data.pagination);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(1); }, [fetchTasks]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => ({ ...f, search: searchInput })), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleCreate = async (data) => {
    setSubmitting(true);
    try {
      await tasksAPI.create(data);
      toast.success('Task created!');
      setShowForm(false);
      fetchTasks(1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (data) => {
    setSubmitting(true);
    try {
      await tasksAPI.update(editingTask._id, data);
      toast.success('Task updated!');
      setEditingTask(null);
      fetchTasks(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await tasksAPI.delete(id);
      toast.success('Task deleted');
      fetchTasks(pagination.page);
    } catch {
      toast.error('Failed to delete task');
    }
  };

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1>My Tasks</h1>
            <p className="page-subtitle">{pagination.total} task{pagination.total !== 1 ? 's' : ''} total</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> New Task
          </button>
        </div>

        {/* Filters Bar */}
        <div className="filters-bar">
          <div className="search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <Filter size={15} />
            <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">All Status</option>
              {STATUSES.filter(Boolean).map((s) => (
                <option key={s} value={s}>{s.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
              ))}
            </select>
            <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
              <option value="">All Priority</option>
              {PRIORITIES.filter(Boolean).map((p) => (
                <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
              ))}
            </select>

            {(filters.status || filters.priority || filters.search) && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => { setFilters({ status: '', priority: '', search: '' }); setSearchInput(''); }}
              >
                Clear
              </button>
            )}
          </div>

          <button className="btn btn-ghost btn-sm" onClick={() => fetchTasks(pagination.page)} title="Refresh">
            <RefreshCw size={15} />
          </button>
        </div>

        {/* Tasks Grid */}
        {loading ? (
          <div className="tasks-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <Plus size={48} />
            <p>No tasks found. {filters.status || filters.priority || filters.search ? 'Try clearing filters.' : 'Create your first task!'}</p>
          </div>
        ) : (
          <>
            <div className="tasks-grid">
              {tasks.map((task) => (
                <TaskCard key={task._id} task={task} onEdit={setEditingTask} onDelete={handleDelete} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page === 1}
                  onClick={() => fetchTasks(pagination.page - 1)}
                >
                  Previous
                </button>
                <span>Page {pagination.page} of {pagination.pages}</span>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page === pagination.pages}
                  onClick={() => fetchTasks(pagination.page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {showForm && (
        <TaskForm onSubmit={handleCreate} onClose={() => setShowForm(false)} loading={submitting} />
      )}
      {editingTask && (
        <TaskForm task={editingTask} onSubmit={handleUpdate} onClose={() => setEditingTask(null)} loading={submitting} />
      )}
    </div>
  );
};

export default Tasks;
