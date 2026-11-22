import {
  IonContent,
  IonIcon,
  IonModal,
} from '@ionic/react';
import {
  alertCircleOutline,
  bicycleOutline,
  checkmarkCircleOutline,
  checkmarkDoneOutline,
  closeOutline,
  notificationsOutline,
  ticketOutline,
  trashOutline,
} from 'ionicons/icons';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useApp } from '../context/AppContext';
import type { AppNotification, NotificationKind } from '../types';
import { formatRelativeTime } from '../utils/activityDate';
import './NotificationCenter.css';

const KIND_META: Record<
  NotificationKind,
  { icon: string; color: string; background: string; label: string }
> = {
  pickup: {
    icon: bicycleOutline,
    color: '#1D4ED8',
    background: '#DBEAFE',
    label: 'Jemputan',
  },
  voucher: {
    icon: ticketOutline,
    color: '#B45309',
    background: '#FEF3C7',
    label: 'Voucher',
  },
  activity: {
    icon: checkmarkCircleOutline,
    color: '#15803D',
    background: '#DCFCE7',
    label: 'Aktivitas',
  },
  system: {
    icon: alertCircleOutline,
    color: '#BE123C',
    background: '#FFE4E6',
    label: 'Info RW',
  },
};

const NotificationCenter: React.FC = () => {
  const {
    currentUser,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
  } = useApp();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const mine = useMemo(
    () =>
      notifications
        .filter((notification) => notification.userId === currentUser.id)
        .sort((a, b) => b.timestamp - a.timestamp),
    [notifications, currentUser.id]
  );

  const visible = onlyUnread ? mine.filter((notification) => !notification.read) : mine;
  const unreadMine = mine.filter((notification) => !notification.read).length;

  const handleOpen = (notification: AppNotification) => {
    markNotificationRead(notification.id);
    setIsOpen(false);
    if (notification.href) navigate(notification.href);
  };

  return (
    <>
      <button
        type="button"
        className="bh-notif-trigger"
        aria-label={`Buka notifikasi, ${unreadCount} belum dibaca`}
        onClick={() => setIsOpen(true)}
      >
        <IonIcon icon={notificationsOutline} />
        {unreadCount > 0 && (
          <span className="bh-notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
        {unreadCount > 0 && <span className="bh-notif-ring" aria-hidden="true" />}
      </button>

      <IonModal
        isOpen={isOpen}
        onDidDismiss={() => setIsOpen(false)}
        className="bh-notif-modal"
      >
        <div className="bh-notif-sheet">
          <div className="bh-notif-header">
            <div>
              <strong>Notifikasi</strong>
              <span>
                {unreadMine > 0
                  ? `${unreadMine} pesan belum dibaca`
                  : 'Semua pesan sudah dibaca'}
              </span>
            </div>
            <button
              type="button"
              className="bh-notif-close"
              aria-label="Tutup notifikasi"
              onClick={() => setIsOpen(false)}
            >
              <IonIcon icon={closeOutline} />
            </button>
          </div>

          <div className="bh-notif-toolbar">
            <div className="bh-notif-filters">
              <button
                type="button"
                className={!onlyUnread ? 'is-active' : ''}
                onClick={() => setOnlyUnread(false)}
              >
                Semua
              </button>
              <button
                type="button"
                className={onlyUnread ? 'is-active' : ''}
                onClick={() => setOnlyUnread(true)}
              >
                Belum dibaca
              </button>
            </div>
            {unreadMine > 0 && (
              <button
                type="button"
                className="bh-notif-mark-all"
                onClick={markAllNotificationsRead}
              >
                <IonIcon icon={checkmarkDoneOutline} /> Tandai semua
              </button>
            )}
          </div>

          <IonContent className="bh-notif-list">
            {visible.length === 0 ? (
              <div className="bh-notif-empty">
                <span aria-hidden="true">🔔</span>
                <strong>{onlyUnread ? 'Tidak ada pesan baru' : 'Belum ada notifikasi'}</strong>
                <p>
                  Notifikasi jemputan, voucher, dan aktivitas poin akan muncul di sini.
                </p>
              </div>
            ) : (
              <div className="bh-notif-items">
                {visible.map((notification) => {
                  const meta = KIND_META[notification.kind] ?? KIND_META.system;
                  return (
                    <button
                      type="button"
                      key={notification.id}
                      className={`bh-notif-item ${notification.read ? '' : 'is-unread'}`}
                      onClick={() => handleOpen(notification)}
                    >
                      <span
                        className="bh-notif-icon"
                        style={{ color: meta.color, background: meta.background }}
                      >
                        <IonIcon icon={meta.icon} />
                      </span>
                      <span className="bh-notif-body">
                        <span className="bh-notif-top">
                          <strong>{notification.title}</strong>
                          {!notification.read && <span className="bh-notif-dot" />}
                        </span>
                        <span className="bh-notif-text">{notification.body}</span>
                        <span className="bh-notif-meta">
                          <span className="bh-notif-kind">{meta.label}</span>
                          <span>{formatRelativeTime(notification.timestamp, now)}</span>
                          {notification.reference && (
                            <span className="bh-notif-ref">#{notification.reference}</span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </IonContent>

          <div className="bh-notif-footer">
            <button
              type="button"
              onClick={clearReadNotifications}
              disabled={!mine.some((notification) => notification.read)}
            >
              <IonIcon icon={trashOutline} /> Hapus yang sudah dibaca
            </button>
          </div>
        </div>
      </IonModal>
    </>
  );
};

export default NotificationCenter;
