const NAV_ITEMS = [
  { view: 'today', icon: '☀️', label: '오늘' },
  { view: 'list', icon: '📋', label: '목록' },
  { view: 'calendar', icon: '📅', label: '캘린더' },
  { view: 'matrix', icon: '🎯', label: '매트릭스' },
];

export default function MobileNav({ currentView, onNavigate }) {
  return (
    <nav className="mobile-bottom-nav">
      {NAV_ITEMS.map(item => (
        <button
          key={item.view}
          className={`mobile-nav-btn${currentView === item.view ? ' active' : ''}`}
          onClick={() => onNavigate(item.view)}
        >
          <span className="mobile-nav-btn-icon">{item.icon}</span>
          <span>{item.label}</span>
          {currentView === item.view && <div className="mobile-active-dot" />}
        </button>
      ))}
    </nav>
  );
}
