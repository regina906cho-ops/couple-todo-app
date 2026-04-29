import { formatDeadline } from '../../utils/date';

const QUADRANTS = [
  { key: 'UU', filter: t =>  t.urgent &&  t.important, label: '긴급 + 중요', sub: '지금 당장!', css: 'quadrant-UU' },
  { key: 'NU', filter: t => !t.urgent &&  t.important, label: '중요 · 여유', sub: '계획 세우기', css: 'quadrant-NU' },
  { key: 'UN', filter: t =>  t.urgent && !t.important, label: '긴급 · 비중요', sub: '위임 고려', css: 'quadrant-UN' },
  { key: 'NN', filter: t => !t.urgent && !t.important, label: '여유 · 비중요', sub: '나중에', css: 'quadrant-NN' },
];

export default function MatrixView({ todos, onEdit }) {
  const active = todos.filter(t => !t.completed);

  return (
    <div className="matrix-grid">
      {QUADRANTS.map(q => {
        const tasks = active.filter(q.filter);
        return (
          <div key={q.key} className={`quadrant ${q.css}`}>
            <div className="quadrant-header">
              <div className="quadrant-label">{q.label}</div>
              <div className="quadrant-sub">{q.sub}</div>
            </div>
            {tasks.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--subtext)', padding: '4px 0' }}>없음</div>
            ) : (
              tasks.map(t => (
                <div key={t.id} className="matrix-card" onClick={() => onEdit(t.id)}>
                  <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t.title}
                  </span>
                  {t.deadline && (
                    <span className="deadline-tag">{formatDeadline(t.deadline)}</span>
                  )}
                </div>
              ))
            )}
          </div>
        );
      })}
    </div>
  );
}
