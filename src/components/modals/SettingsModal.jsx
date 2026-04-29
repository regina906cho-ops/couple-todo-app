import { THEMES } from '../../utils/themes';

export default function SettingsModal({ open, settings, onSetUser, onSetTheme, onClose }) {
  if (!open) return null;

  return (
    <>
      <div className="modal open">
        <div className="modal-box">
          <div className="modal-header">
            <h2 className="modal-title">설정 ⚙️</h2>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>

          <div className="settings-section">
            <h3>현재 사용자</h3>
            <div className="user-switch">
              {['민정', '시우'].map(u => (
                <button
                  key={u}
                  className={`user-btn${settings.currentUser === u ? ' active' : ''}`}
                  onClick={() => onSetUser(u)}
                >
                  {u === '민정' ? '👩' : '👨'} {u}
                </button>
              ))}
            </div>
          </div>

          <div className="settings-section">
            <h3>테마 컬러</h3>
            <div className="theme-grid">
              {Object.entries(THEMES).map(([key, t]) => (
                <button
                  key={key}
                  className={`theme-swatch${settings.theme === key ? ' active' : ''}`}
                  style={{ background: `linear-gradient(135deg, ${t.c1}, ${t.c2})` }}
                  onClick={() => onSetTheme(key)}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: 8 }}>
            <button className="btn-ghost" onClick={onClose}>닫기</button>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" onClick={onClose} />
    </>
  );
}
