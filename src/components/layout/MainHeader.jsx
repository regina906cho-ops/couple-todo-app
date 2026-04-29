const VIEW_TITLES = {
  today: '오늘',
  list: '전체 목록',
  calendar: '캘린더',
  matrix: '아이젠하워 매트릭스',
};

export default function MainHeader({ view, unreadCount, onOpenNotif }) {
  return (
    <header className="main-header">
      <h1 className="main-header-title">{VIEW_TITLES[view] || '오늘'}</h1>
      <div className="main-header-actions">
        <button className="notif-btn" onClick={onOpenNotif} aria-label="알림">
          🔔
          {unreadCount > 0 && (
            <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </button>
      </div>
    </header>
  );
}
