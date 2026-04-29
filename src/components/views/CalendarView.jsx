import { useState } from 'react';
import { todayStr, formatDeadline } from '../../utils/date';
import TodoCard from '../todo/TodoCard';

const DOW = ['일', '월', '화', '수', '목', '금', '토'];

export default function CalendarView({ todos, expandedId, onToggleExpand, onComplete, onEdit, onReact, onToggleSubtask }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(null);

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
    setSelectedDate(null);
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
    setSelectedDate(null);
  }

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = todayStr();

  const dotMap = {};
  todos.filter(t => !t.completed && t.deadline).forEach(t => {
    const d = t.deadline;
    dotMap[d] = (dotMap[d] || 0) + 1;
  });

  const cells = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push(<div key={`e${i}`} className="cal-cell empty" />);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isToday = dateStr === today;
    const isSel = dateStr === selectedDate;
    const dotCount = Math.min(dotMap[dateStr] || 0, 3);
    cells.push(
      <div
        key={d}
        className={`cal-cell${isToday ? ' today' : ''}${isSel ? ' selected' : ''}`}
        onClick={() => setSelectedDate(isSel ? null : dateStr)}
      >
        <span className="cal-day-num">{d}</span>
        {dotCount > 0 && (
          <div className="cal-dots">
            {Array.from({ length: dotCount }, (_, i) => <div key={i} className="cal-dot" />)}
          </div>
        )}
      </div>
    );
  }

  const selectedTodos = selectedDate
    ? todos.filter(t => t.deadline === selectedDate && !t.completed)
    : [];

  return (
    <>
      <div className="cal-nav">
        <button className="cal-nav-btn" onClick={prevMonth}>‹</button>
        <span className="cal-month-label">{year}년 {month + 1}월</span>
        <button className="cal-nav-btn" onClick={nextMonth}>›</button>
      </div>

      <div className="cal-grid">
        {DOW.map(d => <div key={d} className="cal-dow">{d}</div>)}
        {cells}
      </div>

      {selectedDate && (
        <div className="cal-day-tasks section">
          <div className="section-header">
            <span className="section-title">{selectedDate}</span>
            <span className="section-count">{selectedTodos.length}개</span>
          </div>
          {selectedTodos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🗓️</div>
              <div>이 날 할일이 없어요</div>
            </div>
          ) : (
            selectedTodos.map(todo => (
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
        </div>
      )}
    </>
  );
}
