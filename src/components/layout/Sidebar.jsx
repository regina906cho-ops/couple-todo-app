const NAV_ITEMS = [
  { view: 'today', icon: '☀️', label: '오늘' },
  { view: 'list', icon: '📋', label: '목록' },
  { view: 'calendar', icon: '📅', label: '캘린더' },
  { view: 'matrix', icon: '🎯', label: '매트릭스' },
];

export default function Sidebar({ currentView, currentUser, onNavigate, onOpenSettings }) {
  const avatar = currentUser === '민정' ? '👩' : '👨';

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-title">우리 할일 💑</div>
        <div className="sidebar-brand-sub">함께 만드는 일상</div>
      </div>

      <div className="sidebar-user">
        <span className="sidebar-user-avatar">{avatar}</span>
        <div className="sidebar-user-info">
          <div className="sidebar-user-label">현재 사용자</div>
          <div className="sidebar-user-name">{currentUser}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <button
            key={item.view}
            className={`nav-btn${currentView === item.view ? ' active' : ''}`}
            onClick={() => onNavigate(item.view)}
          >
            <span className="nav-btn-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="settings-btn" onClick={onOpenSettings}>
          <span>⚙️</span>
          설정
        </button>
      </div>
    </aside>
  );
}
