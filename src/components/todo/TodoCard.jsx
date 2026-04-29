import { formatDeadline, isOverdue } from '../../utils/date';

const ASSIGNEE_ICON = { '민정': '👩', '시우': '👨', '같이': '👫' };

export default function TodoCard({ todo, expanded, onToggleExpand, onComplete, onEdit, onReact, onToggleSubtask }) {
  const overdue = isOverdue(todo);
  const deadlineText = formatDeadline(todo.deadline);
  const subtasksDone = todo.subtasks.filter(s => s.done).length;
  const subtasksTotal = todo.subtasks.length;

  function handleCheckClick(e) {
    e.stopPropagation();
    onComplete(todo.id);
  }

  function handleReactClick(e) {
    e.stopPropagation();
    onReact(todo.id);
  }

  return (
    <div className={`todo-card${todo.urgent ? ' urgent' : ''}${todo.completed ? ' completed' : ''}`}>
      <div className="todo-card-main" onClick={() => onToggleExpand(todo.id)}>
        <button
          className={`check-btn${todo.completed ? ' done' : ''}`}
          onClick={handleCheckClick}
          aria-label="완료 토글"
        >
          {todo.completed && '✓'}
        </button>

        <div className="todo-body">
          <div className={`todo-title${todo.completed ? ' done' : ''}`}>{todo.title}</div>
          <div className="todo-meta">
            {todo.category && <span className="pill">{todo.category}</span>}
            {deadlineText && (
              <span className={`pill deadline${overdue ? ' overdue' : ''}`}>
                {overdue ? '⚠️ ' : ''}{deadlineText}
              </span>
            )}
            {todo.urgent && <span className="pill urgent-flag">긴급</span>}
            {subtasksTotal > 0 && (
              <span className="pill">{subtasksDone}/{subtasksTotal}</span>
            )}
            <span title={todo.assignee}>{ASSIGNEE_ICON[todo.assignee]}</span>
          </div>
        </div>

        <div className="todo-right">
          {todo.completed && todo.reaction && (
            <span className="reaction-display">{todo.reaction}</span>
          )}
          {todo.completed && !todo.reaction && (
            <button className="react-btn" onClick={handleReactClick}>+반응</button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="todo-card-body">
          {todo.memo && <p className="todo-memo">{todo.memo}</p>}
          {todo.subtasks.map(sub => (
            <label key={sub.id} className="subtask-item">
              <input
                type="checkbox"
                checked={sub.done}
                onChange={() => onToggleSubtask(todo.id, sub.id)}
              />
              <span className={`subtask-label${sub.done ? ' done' : ''}`}>{sub.title}</span>
            </label>
          ))}
          <button className="card-edit-btn" onClick={e => { e.stopPropagation(); onEdit(todo.id); }}>
            ✏️ 수정
          </button>
        </div>
      )}
    </div>
  );
}
