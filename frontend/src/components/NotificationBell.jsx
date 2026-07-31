import { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../context/SocketContext';

export default function NotificationBell() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <div className="bell-wrapper" ref={ref}>
      <button
        className={`wire-trigger${unreadCount > 0 ? ' has-unread' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label={`Wire feed, ${unreadCount} unread`}
        aria-expanded={open}
        title="Notifications"
      >
        <span className="bell-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" role="img">
            <path d="M18 16v-5a6 6 0 0 0-12 0v5l-2 2h16l-2-2Z" />
            <path d="M10 20a2.2 2.2 0 0 0 4 0" />
          </svg>
        </span>
        <span className="wire-trigger-label">Notifications</span>
        {unreadCount > 0 && <span className="count">{unreadCount}</span>}
      </button>

      {open && (
        <div className="wire-feed">
          <div className="wire-feed-header">
            <span>Dispatches</span>
            {notifications.length > 0 && (
              <button className="link-btn" onClick={markAllAsRead}>Clear all</button>
            )}
          </div>
          {notifications.length === 0 && <div className="wire-empty">Nothing on the wire yet.</div>}
          <ul className="wire-list">
            {notifications.map((n) => (
              <li key={n.id} className={`type-${n.type.toLowerCase()} ${n.isRead ? 'read' : 'unread'}`}>
                <div className="wire-item-top">
                  <span className={`stamp type-${n.type.toLowerCase()}`}>{n.type}</span>
                  <span className="wire-time">{new Date(n.createdAt).toLocaleTimeString()}</span>
                </div>
                <p>{n.message}</p>
                {!n.isRead && (
                  <button className="link-btn" onClick={() => markAsRead(n.id)}>Mark as read</button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

