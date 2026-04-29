import { formatRelativeTime } from '../../utils/date';

export default function NotifPanel({ open, notifs, onClose }) {
  return (
    <>
      <div className={`notif-panel${open ? ' open' : ''}`}>
        <div className="notif-panel-header">
          <span>알림 🔔</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="notif-list">
          {notifs.length === 0 ? (
            <div className="notif-empty">알림이 없어요</div>
          ) : (
            notifs.map(n => (
              <div key={n.id} className={`notif-item${n.read ? '' : ' unread'}`}>
                <span className="notif-icon">{n.type === 'complete' ? '✅' : '😊'}</span>
                <div className="notif-body">
                  <div className="notif-message">{n.message}</div>
                  <div className="notif-time">{formatRelativeTime(n.createdAt)}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <div className={`notif-overlay${open ? ' show' : ''}`} onClick={onClose} />
    </>
  );
}
