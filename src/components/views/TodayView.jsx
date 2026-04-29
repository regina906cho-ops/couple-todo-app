import { useState } from 'react';
import { todayStr, isOverdue } from '../../utils/date';
import TodoCard from '../todo/TodoCard';
import HabitTracker from '../habit/HabitTracker';

export default function TodayView({ todos, expandedId, onToggleExpand, onComplete, onEdit, onReact, onToggleSubtask, computeStreak, computeWeekDots }) {
  const [showCompleted, setShowCompleted] = useState(false);
  const today = todayStr();

  const activeTodos = todos.filter(t =>
    !t.completed &&
    t.recurring === 'none' &&
    (t.deadline === today || isOverdue(t) || !t.deadline)
  );

  const completedTodos = showCompleted
    ? todos.filter(t => t.completed && t.recurring === 'none')
    : [];

  const urgentCount = activeTodos.filter(t => t.urgent).length;

  return (
    <>
      <div className="section section-today">
        <div className="section-header">
          <span className="section-title">오늘 할일</span>
          <span className="section-count">{activeTodos.length}개</span>
        </div>
        {activeTodos.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎉</div>
            <div>오늘 할일이 없어요!</div>
            <div style={{ fontSize: 11, marginTop: 4, color: 'var(--subtext)' }}>
              아래 입력창에서 할일을 추가해보세요
            </div>
          </div>
        ) : (
          activeTodos.map(todo => (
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
          ))
        )}

        <label className="show-completed-row">
          <input
            type="checkbox"
            checked={showCompleted}
            onChange={e => setShowCompleted(e.target.checked)}
          />
          완료된 할일 보기 ({todos.filter(t => t.completed && t.recurring === 'none').length})
        </label>
      </div>

      {showCompleted && completedTodos.length > 0 && (
        <div className="section">
          <div className="section-header">
            <span className="section-title">완료됨</span>
            <span className="section-count">{completedTodos.length}개</span>
          </div>
          {completedTodos.map(todo => (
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
      )}

      <div className="section">
        <div className="section-header">
          <span className="section-title">습관 트래커</span>
        </div>
        <HabitTracker
          todos={todos}
          computeStreak={computeStreak}
          computeWeekDots={computeWeekDots}
        />
      </div>
    </>
  );
}
