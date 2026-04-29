import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { uid } from '../utils/id';
import { todayStr, getWeekBounds } from '../utils/date';

function maybeResetRecurring(todo) {
  if (todo.recurring === 'none' || !todo.completed || !todo.completedAt) return todo;
  const completedDate = new Date(todo.completedAt);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (todo.recurring === 'weekly') {
    const weekStart = d => {
      const t = new Date(d);
      t.setHours(0, 0, 0, 0);
      t.setDate(t.getDate() - ((t.getDay() + 6) % 7));
      return t.getTime();
    };
    if (weekStart(today) > weekStart(completedDate)) {
      return { ...todo, completed: false, completedAt: '', completedBy: '' };
    }
  }

  if (todo.recurring === 'monthly') {
    if (
      today.getFullYear() !== completedDate.getFullYear() ||
      today.getMonth() !== completedDate.getMonth()
    ) {
      return { ...todo, completed: false, completedAt: '', completedBy: '' };
    }
  }

  return todo;
}

function fromDb(row) {
  return {
    id: row.id,
    title: row.title,
    memo: row.memo,
    deadline: row.deadline,
    category: row.category,
    assignee: row.assignee,
    urgent: row.urgent,
    important: row.important,
    recurring: row.recurring,
    subtasks: row.subtasks,
    completed: row.completed,
    completedAt: row.completed_at,
    completedBy: row.completed_by,
    completionHistory: row.completion_history,
    reaction: row.reaction,
    createdAt: row.created_at,
  };
}

function toDb(todo) {
  return {
    id: todo.id,
    title: todo.title,
    memo: todo.memo,
    deadline: todo.deadline,
    category: todo.category,
    assignee: todo.assignee,
    urgent: todo.urgent,
    important: todo.important,
    recurring: todo.recurring,
    subtasks: todo.subtasks,
    completed: todo.completed,
    completed_at: todo.completedAt,
    completed_by: todo.completedBy,
    completion_history: todo.completionHistory,
    reaction: todo.reaction,
    created_at: todo.createdAt,
  };
}

export function useTodos(pushNotif, currentUser) {
  const [todos, setTodos] = useState([]);

  useEffect(() => {
    supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setTodos(data.map(row => maybeResetRecurring(fromDb(row))));
      });

    const channel = supabase
      .channel('todos-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'todos' }, ({ new: row }) => {
        setTodos(prev => {
          if (prev.some(t => t.id === row.id)) return prev;
          return [maybeResetRecurring(fromDb(row)), ...prev];
        });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'todos' }, ({ new: row }) => {
        setTodos(prev => prev.map(t => t.id === row.id ? maybeResetRecurring(fromDb(row)) : t));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'todos' }, ({ old: row }) => {
        setTodos(prev => prev.filter(t => t.id !== row.id));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  async function createTodo(fields) {
    const todo = {
      id: uid(),
      title: fields.title?.trim() || '',
      memo: fields.memo || '',
      deadline: fields.deadline || '',
      category: fields.category || '',
      assignee: fields.assignee || currentUser,
      urgent: !!fields.urgent,
      important: !!fields.important,
      recurring: fields.recurring || 'none',
      subtasks: fields.subtasks || [],
      completed: false,
      completedAt: '',
      completedBy: '',
      completionHistory: [],
      reaction: '',
      createdAt: new Date().toISOString(),
    };
    // Optimistic update
    setTodos(prev => [todo, ...prev]);
    await supabase.from('todos').insert(toDb(todo));
    return todo;
  }

  async function updateTodo(id, fields) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, ...fields } : t));
    const todo = todos.find(t => t.id === id);
    if (todo) await supabase.from('todos').update(toDb({ ...todo, ...fields })).eq('id', id);
  }

  async function deleteTodo(id) {
    setTodos(prev => prev.filter(t => t.id !== id));
    await supabase.from('todos').delete().eq('id', id);
  }

  async function completeTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    const markingDone = !todo.completed;

    const patch = {
      completed: markingDone,
      completedAt: markingDone ? new Date().toISOString() : '',
      completedBy: markingDone ? currentUser : '',
    };
    if (markingDone && todo.recurring !== 'none') {
      patch.completionHistory = [
        ...(todo.completionHistory || []),
        { date: todayStr(), by: currentUser },
      ];
    }

    const updated = { ...todo, ...patch };
    setTodos(prev => prev.map(t => t.id === id ? updated : t));
    await supabase.from('todos').update(toDb(updated)).eq('id', id);

    if (markingDone && pushNotif) {
      pushNotif('complete', `${currentUser}이(가) "${todo.title}"을(를) 완료했어요 ✅`);
    }
  }

  async function toggleSubtask(todoId, subtaskId) {
    const todo = todos.find(t => t.id === todoId);
    if (!todo) return;
    const subtasks = todo.subtasks.map(s =>
      s.id === subtaskId ? { ...s, done: !s.done } : s
    );
    const updated = { ...todo, subtasks };
    setTodos(prev => prev.map(t => t.id === todoId ? updated : t));
    await supabase.from('todos').update({ subtasks }).eq('id', todoId);
  }

  async function addReaction(todoId, emoji, pushNotifFn) {
    const todo = todos.find(t => t.id === todoId);
    if (!todo) return;
    setTodos(prev => prev.map(t => t.id === todoId ? { ...t, reaction: emoji } : t));
    await supabase.from('todos').update({ reaction: emoji }).eq('id', todoId);
    if (pushNotifFn) {
      setTimeout(() => {
        pushNotifFn('reaction', `${currentUser}이(가) "${todo.title}"에 ${emoji} 반응을 남겼어요`);
      }, 0);
    }
  }

  function computeStreak(todo) {
    const result = { 민정: 0, 시우: 0 };
    const history = todo.completionHistory || [];
    for (const user of ['민정', '시우']) {
      let streak = 0;
      for (let i = 0; i < 52; i++) {
        const { start, end } = getWeekBounds(i);
        const done = history.some(h => h.by === user && h.date >= start && h.date <= end);
        if (done) streak++;
        else break;
      }
      result[user] = streak;
    }
    return result;
  }

  function computeWeekDots(todo) {
    const history = todo.completionHistory || [];
    return Array.from({ length: 7 }, (_, i) => {
      const { start, end } = getWeekBounds(6 - i);
      return history.some(h => h.date >= start && h.date <= end);
    });
  }

  return {
    todos,
    createTodo,
    updateTodo,
    deleteTodo,
    completeTodo,
    toggleSubtask,
    addReaction,
    computeStreak,
    computeWeekDots,
  };
}
