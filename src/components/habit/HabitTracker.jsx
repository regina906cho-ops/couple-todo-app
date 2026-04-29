export default function HabitTracker({ todos, computeStreak, computeWeekDots }) {
  const recurringTodos = todos.filter(t => t.recurring !== 'none');

  if (!recurringTodos.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🔁</div>
        <div>반복 할일이 없어요</div>
        <div style={{ fontSize: 11, marginTop: 4, color: 'var(--subtext)' }}>
          할일 추가 시 '반복' 옵션을 설정해보세요
        </div>
      </div>
    );
  }

  return (
    <div>
      {recurringTodos.map(todo => {
        const dots = computeWeekDots(todo);
        const streak = computeStreak(todo);
        return (
          <div key={todo.id} className="habit-card">
            <div className="habit-header">
              <span className="habit-title">{todo.title}</span>
              <span className="habit-assignee">
                {todo.recurring === 'weekly' ? '매주' : '매월'} · {todo.assignee}
              </span>
            </div>
            <div className="habit-dots">
              {dots.map((done, i) => (
                <div key={i} className={`habit-dot${done ? ' done' : ''}`} title={`${7 - i}주 전`} />
              ))}
            </div>
            <div className="habit-streaks">
              {streak['민정'] > 0 && (
                <span className="streak-chip">👩 민정 🔥{streak['민정']}주</span>
              )}
              {streak['시우'] > 0 && (
                <span className="streak-chip">👨 시우 🔥{streak['시우']}주</span>
              )}
              {streak['민정'] === 0 && streak['시우'] === 0 && (
                <span className="streak-chip" style={{ color: 'var(--subtext)' }}>아직 기록 없음</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
