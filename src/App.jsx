import { useState, useEffect, useCallback } from 'react';
import { useSettings } from './store/useSettings';
import { useNotifs } from './store/useNotifs';
import { useTodos } from './store/useTodos';
import { applyTheme } from './utils/themes';

import Sidebar from './components/layout/Sidebar';
import MobileNav from './components/layout/MobileNav';
import MainHeader from './components/layout/MainHeader';
import QuickAddBar from './components/layout/QuickAddBar';

import TodayView from './components/views/TodayView';
import ListView from './components/views/ListView';
import CalendarView from './components/views/CalendarView';
import MatrixView from './components/views/MatrixView';

import TaskModal from './components/modals/TaskModal';
import SettingsModal from './components/modals/SettingsModal';
import EmojiModal from './components/modals/EmojiModal';
import NotifPanel from './components/modals/NotifPanel';

import './styles/global.css';

function Toast({ message }) {
  return <div className={`toast${message ? ' show' : ''}`}>{message}</div>;
}

export default function App() {
  const { settings, setUser, setTheme } = useSettings();
  const { notifs, pushNotif, markAllRead, unreadCount } = useNotifs();
  const { todos, createTodo, updateTodo, deleteTodo, completeTodo, toggleSubtask, addReaction, computeStreak, computeWeekDots } = useTodos(pushNotif, settings.currentUser);

  const [view, setView] = useState('today');
  const [expandedId, setExpandedId] = useState(null);

  // Modal states
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notifPanelOpen, setNotifPanelOpen] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [emojiTargetId, setEmojiTargetId] = useState(null);

  // Toast
  const [toast, setToast] = useState('');
  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  // Apply theme on mount
  useEffect(() => {
    applyTheme(settings.theme);
  }, []);

  function navigate(v) {
    setView(v);
    setExpandedId(null);
  }

  function handleToggleExpand(id) {
    setExpandedId(prev => prev === id ? null : id);
  }

  function handleComplete(id) {
    completeTodo(id);
    const todo = todos.find(t => t.id === id);
    if (todo && !todo.completed) {
      showToast(`"${todo.title}" 완료! 🎉`);
    }
  }

  function handleOpenAdd() {
    setEditingTodo(null);
    setTaskModalOpen(true);
  }

  function handleOpenEdit(id) {
    setEditingTodo(todos.find(t => t.id === id) || null);
    setTaskModalOpen(true);
  }

  function handleSaveTodo(form) {
    if (editingTodo) {
      updateTodo(editingTodo.id, form);
      showToast('할일이 수정됐어요 ✏️');
    } else {
      createTodo(form);
      showToast('할일이 추가됐어요 ✅');
    }
    setTaskModalOpen(false);
  }

  function handleDeleteTodo(id) {
    deleteTodo(id);
    setTaskModalOpen(false);
    showToast('할일이 삭제됐어요');
  }

  function handleQuickAdd(title) {
    createTodo({ title, assignee: settings.currentUser });
    showToast(`"${title}" 추가됐어요`);
  }

  function handleOpenReact(todoId) {
    setEmojiTargetId(todoId);
    setEmojiOpen(true);
  }

  function handlePickEmoji(emoji) {
    addReaction(emojiTargetId, emoji, pushNotif);
    setEmojiOpen(false);
    showToast(`리액션 ${emoji} 을 남겼어요`);
  }

  function handleOpenNotif() {
    setNotifPanelOpen(true);
    markAllRead();
  }

  const showQuickAdd = view === 'today' || view === 'list';

  return (
    <div className="app-frame">
      <Sidebar
        currentView={view}
        currentUser={settings.currentUser}
        onNavigate={navigate}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="main">
        <MainHeader
          view={view}
          unreadCount={unreadCount}
          onOpenNotif={handleOpenNotif}
        />
        <div className="main-content">
          {view === 'today' && (
            <TodayView
              todos={todos}
              expandedId={expandedId}
              onToggleExpand={handleToggleExpand}
              onComplete={handleComplete}
              onEdit={handleOpenEdit}
              onReact={handleOpenReact}
              onToggleSubtask={toggleSubtask}
              computeStreak={computeStreak}
              computeWeekDots={computeWeekDots}
            />
          )}
          {view === 'list' && (
            <ListView
              todos={todos}
              expandedId={expandedId}
              onToggleExpand={handleToggleExpand}
              onComplete={handleComplete}
              onEdit={handleOpenEdit}
              onReact={handleOpenReact}
              onToggleSubtask={toggleSubtask}
            />
          )}
          {view === 'calendar' && (
            <CalendarView
              todos={todos}
              expandedId={expandedId}
              onToggleExpand={handleToggleExpand}
              onComplete={handleComplete}
              onEdit={handleOpenEdit}
              onReact={handleOpenReact}
              onToggleSubtask={toggleSubtask}
            />
          )}
          {view === 'matrix' && (
            <MatrixView
              todos={todos}
              onEdit={handleOpenEdit}
            />
          )}
        </div>
        {showQuickAdd && <QuickAddBar onAdd={handleQuickAdd} />}
      </div>

      <MobileNav currentView={view} onNavigate={navigate} />

      <button className="fab" onClick={handleOpenAdd} aria-label="할일 추가">+</button>

      {/* Modals */}
      <TaskModal
        open={taskModalOpen}
        todo={editingTodo}
        currentUser={settings.currentUser}
        onSave={handleSaveTodo}
        onDelete={handleDeleteTodo}
        onClose={() => setTaskModalOpen(false)}
      />
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onSetUser={setUser}
        onSetTheme={setTheme}
        onClose={() => setSettingsOpen(false)}
      />
      <EmojiModal
        open={emojiOpen}
        onPick={handlePickEmoji}
        onClose={() => setEmojiOpen(false)}
      />
      <NotifPanel
        open={notifPanelOpen}
        notifs={notifs}
        onClose={() => setNotifPanelOpen(false)}
      />

      <Toast message={toast} />
    </div>
  );
}
