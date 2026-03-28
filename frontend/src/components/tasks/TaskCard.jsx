import React from 'react';
import { Pencil, Trash2, Clock, Tag } from 'lucide-react';

const PRIORITY_COLORS = { low: 'green', medium: 'amber', high: 'red' };
const STATUS_COLORS = { todo: 'gray', 'in-progress': 'blue', done: 'green' };

const TaskCard = ({ task, onEdit, onDelete }) => {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className={`task-card ${task.status === 'done' ? 'task-done' : ''}`}>
      <div className="task-card-header">
        <span className={`badge badge-${PRIORITY_COLORS[task.priority]}`}>
          {task.priority}
        </span>
        <span className={`badge badge-${STATUS_COLORS[task.status]}`}>
          {task.status.replace('-', ' ')}
        </span>
      </div>

      <h3 className={`task-title ${task.status === 'done' ? 'strikethrough' : ''}`}>
        {task.title}
      </h3>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      {task.dueDate && (
        <div className={`task-due ${isOverdue ? 'overdue' : ''}`}>
          <Clock size={12} />
          <span>{isOverdue ? 'Overdue · ' : ''}{formatDate(task.dueDate)}</span>
        </div>
      )}

      {task.tags?.length > 0 && (
        <div className="task-tags">
          <Tag size={12} />
          {task.tags.map((tag) => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
      )}

      <div className="task-card-actions">
        <button onClick={() => onEdit(task)} className="btn-icon btn-edit" title="Edit">
          <Pencil size={15} />
        </button>
        <button onClick={() => onDelete(task._id)} className="btn-icon btn-delete" title="Delete">
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
