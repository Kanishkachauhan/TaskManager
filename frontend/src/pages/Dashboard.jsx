import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Clock, ListTodo, Flame, Plus, ArrowRight } from 'lucide-react';
import { tasksAPI } from '../../utils/tasksAPI';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../components/ui/Navbar';

const StatCard = ({ icon, label, value, color, sublabel }) => (
  <div className={`stat-card stat-${color}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-info">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {sublabel && <span className="stat-sublabel">{sublabel}</span>}
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, tasksRes] = await Promise.all([
          tasksAPI.getStats(),
          tasksAPI.getAll({ limit: 5, sort: '-createdAt' }),
        ]);
        setStats(statsRes.data.data.stats);
        setRecentTasks(tasksRes.data.data.tasks);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const STATUS_COLOR = { todo: 'gray', 'in-progress': 'blue', done: 'green' };
  const PRIORITY_COLOR = { low: 'green', medium: 'amber', high: 'red' };

  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1>{getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
            <p className="page-subtitle">Here's what's happening with your tasks today.</p>
          </div>
          <Link to="/tasks" className="btn btn-primary">
            <Plus size={16} /> New Task
          </Link>
        </div>

        {loading ? (
          <div className="loading-grid">
            {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : (
          <>
            <div className="stats-grid">
              <StatCard icon={<ListTodo size={22} />} label="Total Tasks" value={stats?.total ?? 0} color="purple" />
              <StatCard icon={<Clock size={22} />} label="In Progress" value={stats?.inProgress ?? 0} color="blue" sublabel={`${stats?.todo ?? 0} to do`} />
              <StatCard icon={<CheckSquare size={22} />} label="Completed" value={stats?.done ?? 0} color="green" sublabel={stats?.total ? `${Math.round((stats.done / stats.total) * 100)}% done` : ''} />
              <StatCard icon={<Flame size={22} />} label="High Priority" value={stats?.highPriority ?? 0} color="red" sublabel="needs attention" />
            </div>

            <div className="section-header">
              <h2>Recent Tasks</h2>
              <Link to="/tasks" className="link-arrow">View all <ArrowRight size={14} /></Link>
            </div>

            {recentTasks.length === 0 ? (
              <div className="empty-state">
                <CheckSquare size={48} />
                <p>No tasks yet. Create your first one!</p>
                <Link to="/tasks" className="btn btn-primary"><Plus size={16} /> Create Task</Link>
              </div>
            ) : (
              <div className="recent-tasks-list">
                {recentTasks.map((task) => (
                  <div key={task._id} className="recent-task-row">
                    <div className="recent-task-info">
                      <span className={`dot dot-${STATUS_COLOR[task.status]}`} />
                      <span className={`recent-task-title ${task.status === 'done' ? 'strikethrough' : ''}`}>{task.title}</span>
                    </div>
                    <div className="recent-task-meta">
                      <span className={`badge badge-sm badge-${PRIORITY_COLOR[task.priority]}`}>{task.priority}</span>
                      <span className="badge badge-sm">{task.status.replace('-', ' ')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
