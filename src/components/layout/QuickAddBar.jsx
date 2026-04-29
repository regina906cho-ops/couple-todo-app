import { useState } from 'react';

export default function QuickAddBar({ onAdd }) {
  const [value, setValue] = useState('');

  function submit() {
    const t = value.trim();
    if (!t) return;
    onAdd(t);
    setValue('');
  }

  return (
    <div className="quick-add-bar">
      <input
        className="quick-input"
        type="text"
        placeholder="빠르게 할일 추가..."
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && submit()}
      />
      <button className="quick-submit" onClick={submit}>추가</button>
    </div>
  );
}
