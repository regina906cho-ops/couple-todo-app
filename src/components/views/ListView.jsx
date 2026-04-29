import { useState } from 'react';
import TodoCard from '../todo/TodoCard';

const ASSIGNEES = ['전체', '민정', '시우', '같이'];
const CATEGORIES = ['전체', '집안일', '재정', '업무'];

export default function ListView({ todos, expandedId, onToggleExpand, onComplete, onEdit, onReact, onToggleSubtask }) {
  const [filterAssignee, setFilterAssignee] = useState('전체');
  const [filterCategory, setFilterCategory] = useState('전체');
  const [showCompleted, setShowCompleted] = useState(false);

  let filtered = todos.filter(t => showCompleted ? true : !t.completed);
  if (filterAssignee !== '전체') filtered = filtered.filter(t => t.assignee === filterAssignee);
  if (filterCategory !== '전체') filtered = filtered.filter(t => t.category === filterCategory);

  const groups = [
    { key: '집안일', label: '집안일' },
    { key: '재정', label: '재정' },
    { key: '업무', label: '업무' },
    { key: '', label: '기타' },
  ];

  const grouped = groups.map(g => ({
    ...g,
    todos: filtered.filter(t => t.category === g.key),
  })).filter(g => g.todos.length > 0);

  const allEmpty = filtered.length === 0;

  return (
    <>
      <div className="filter-bar">
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {ASSIGNEES.map(a => (
            <button
              key={a}
              className={`filter-chip${filterAssignee === a ? ' active' : ''}`}
              onClick={() => setFilterAssignee(a)}
            >
              {a === '전체' ? '전체' : a === '민정' ? '👩 민정' : a === '시우' ? '👨 시우' : '👫 같이'}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {CATEGORIES.map(c => (
            <button
              key={c}
              className={`filter-chip${filterCategory === c ? ' active' : ''}`}
              onClick={() => setFilterCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {allEmpty ? (
        <div className="empty-state">
          <div className="empty-state-icon">📋</div>
          <div>할일이 없어요</div>
        </div>
      ) : (
        grouped.map(group => (
          <div key={group.key} className="section">
            <div className="section-header">
              <span className="section-title">{group.label}</span>
              <span className="section-count">{group.todos.length}개</span>
            </div>
            {group.todos.map(todo => (
              <TodoCard
                key={todo.id}
                todo={todo}
                expanded={expandedId === todo.id}
                onToggleExpand={onToggleExpand}
                onComplete={onComplete}
                onEdit={onEdit}
                onReact={onReact}
                onToggleSubtask={onToggleSubtask}
              />
            ))}
          </div>
        ))
      )}

      <label className="show-completed-row">
        <input
          type="checkbox"
          checked={showCompleted}
          onChange={e => setShowCompleted(e.target.checked)}
        />
        완료된 할일 보기 ({todos.filter(t => t.completed).length})
      </label>
    </>
  );
}
