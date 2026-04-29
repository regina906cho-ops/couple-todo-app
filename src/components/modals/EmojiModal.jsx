const EMOJIS = ['❤️','👍','🎉','😂','😍','🔥','💪','✅','😮','🙏','⭐','💯','🥰','😊','🤩','👏','🎊','💕','🌟','🏆','😁','🤗','💖','🎈'];

export default function EmojiModal({ open, onPick, onClose }) {
  if (!open) return null;

  return (
    <>
      <div className="modal open">
        <div className="modal-box" style={{ maxWidth: 340 }}>
          <div className="modal-header">
            <h2 className="modal-title">리액션 선택</h2>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>
          <div className="emoji-grid">
            {EMOJIS.map(e => (
              <button key={e} className="emoji-btn" onClick={() => onPick(e)}>
                {e}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="modal-backdrop show" onClick={onClose} />
    </>
  );
}
