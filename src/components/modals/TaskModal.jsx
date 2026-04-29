import { useState, useEffect } from 'react';
import { uid } from '../../utils/id';

const ASSIGNEES = ['민정', '시우', '같이'];
const CATEGORIES = ['', '집안일', '재정', '업무'];
const RECURRING = [
  { value: 'none', label: '반복 없음' },
  { value: 'weekly', label: '매주' },
  { value: 'monthly', label: '매월' },
];

const EMPTY_FORM = {
  title: '',
  memo: '',
  deadline: '',
  category: '',
  assignee: '민정',
  urgent: false,
  important: false,
  recurring: 'none',
  subtasks: [],
};

export default function TaskModal({ open, todo, currentUser, onSave, onDelete, onClose }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [subtaskInput, setSubtaskInput] = useState('');

  useEffect(() => {
    if (open) {
      setForm(todo
        ? { ...EMPTY_FORM, ...todo, subtasks: [...(todo.subtasks || [])] }
        : { ...EMPTY_FORM, assignee: currentUser }
      );
      setSubtaskInput('');
    }
  }, [open, todo, currentUser]);

  function set(key, value) {
    setForm(f => ({ ...f, [key]: value }));
  }

  function addSubtask() {
    const t = subtaskInput.trim();
    if (!t) return;
    setForm(f => ({ ...f, subtasks: [...f.subtasks, { id: uid(), title: t, done: false }] }));
    setSubtaskInput('');
  }

  function removeSubtask(id) {
    setForm(f => ({ ...f, subtasks: f.subtasks.filter(s => s.id !== id) }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSave(form);
  }

  if (!open) return null;

  return (
    <>
      <div className="modal open">
        <div className="modal-box">
          <div className="modal-header">
            <h2 className="modal-title">{todo ? '할일 수정' : '할일 추가'}</h2>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">제목 *</label>
              <input
                className="form-input"
                type="text"
                placeholder="할일을 입력하세요"
                value={form.title}
                onChange={e => set('title', e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">메모</label>
              <textarea
                className="form-textarea"
                placeholder="추가 설명 (선택)"
                value={form.memo}
                onChange={e => set('memo', e.target.value)}
              />
            </div>

            <div className="form-row-2 form-group">
              <div>
                <label className="form-label">마감일</label>
                <input
                  className="form-input"
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  onChange={e => set('deadline', e.target.value)}
                />
              </div>
              <div>
                <label className="form-label">카테고리</label>
                <select
                  className="form-input"
                  value={form.category}
                  onChange={e => set('category', e.target.value)}
                >
                  <option value="">없음</option>
                  <option value="집안일">집안일</option>
                  <option value="재정">재정</option>
                  <option value="업무">업무</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">담당자</label>
              <div className="toggle-group">
                {ASSIGNEES.map(a => (
                  <button
                    key={a}
                    type="button"
                    className={`toggle-chip${form.assignee === a ? ' active' : ''}`}
                    onClick={() => set('assignee', a)}
                  >
                    {a === '민정' ? '👩 민정' : a === '시우' ? '👨 시우' : '👫 같이'}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">우선순위</label>
              <div style={{ display: 'flex', gap: 16 }}>
                <label className="form-checkbox-row">
                  <input
                    type="checkbox"
                    name="urgent"
                    checked={form.urgent}
                    onChange={e => set('urgent', e.target.checked)}
                  />
                  긴급
                </label>
                <label className="form-checkbox-row">
                  <input
                    type="checkbox"
                    name="important"
                    checked={form.important}
                    onChange={e => set('important', e.target.checked)}
                  />
                  중요
                </label>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">반복</label>
              <div className="toggle-group">
                {RECURRING.map(r => (
                  <button
                    key={r.value}
                    type="button"
                    className={`toggle-chip${form.recurring === r.value ? ' active' : ''}`}
                    onClick={() => set('recurring', r.value)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">세부 항목</label>
              {form.subtasks.map(sub => (
                <div key={sub.id} className="subtask-form-item">
                  <span style={{ flex: 1 }}>{sub.title}</span>
                  <button
                    type="button"
                    className="subtask-remove-btn"
                    onClick={() => removeSubtask(sub.id)}
                  >✕</button>
                </div>
              ))}
              <div className="subtask-input-row">
                <input
                  type="text"
                  placeholder="세부 항목 추가..."
                  value={subtaskInput}
                  onChange={e => setSubtaskInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSubtask())}
                />
                <button type="button" className="subtask-add-btn" onClick={addSubtask}>+ 추가</button>
              </div>
            </div>

            <div className="modal-footer">
              <div>
                {todo && (
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => onDelete(todo.id)}
                  >
                    삭제
                  </button>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn-ghost" onClick={onClose}>취소</button>
                <button type="submit" className="btn-primary">저장</button>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-backdrop show" onClick={onClose} />
    </>
  );
}
