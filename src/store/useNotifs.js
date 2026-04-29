import { useState, useEffect } from 'react';
import { uid } from '../utils/id';

const LS_KEY = 'coupletodo_notifs';

function load() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || [];
  } catch {
    return [];
  }
}

export function useNotifs() {
  const [notifs, setNotifs] = useState(load);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(notifs));
  }, [notifs]);

  function pushNotif(type, message) {
    setNotifs(prev => [
      { id: uid(), type, message, read: false, createdAt: new Date().toISOString() },
      ...prev,
    ]);
  }

  function markAllRead() {
    setNotifs(prev => prev.map(n => ({ ...n, read: true })));
  }

  const unreadCount = notifs.filter(n => !n.read).length;

  return { notifs, pushNotif, markAllRead, unreadCount };
}
