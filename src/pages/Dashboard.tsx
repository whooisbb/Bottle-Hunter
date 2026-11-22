import {
  IonBadge,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
  IonToolbar,
} from '@ionic/react';
import { arrowForwardOutline, peopleOutline, sparklesOutline } from 'ionicons/icons';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import AdminOverview from '../components/AdminOverview';
import DashboardStats from '../components/DashboardStats';
import NotificationCenter from '../components/NotificationCenter';
import PickupQueue from '../components/PickupQueue';
import { useApp } from '../context/AppContext';
import {
  formatRelativeTime,
  getActivityTimestamp,
} from '../utils/activityDate';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { currentUser, currentRole, activities } = useApp();
  const navigate = useNavigate();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const recent = useMemo(
    () =>
      [...activities]
        .sort((a, b) => getActivityTimestamp(b) - getActivityTimestamp(a))
        .slice(0, 4),
    [activities]
  );

  if (currentRole === 'warga') {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <div className="dash-guard">
            <span aria-hidden="true">🔒</span>
            <strong>Dashboard khusus petugas & admin</strong>
            <p>Masuk sebagai petugas atau pengurus RW untuk melihat panel operasional.</p>
            <IonButton onClick={() => navigate('/login')}>Ganti peran</IonButton>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  const isAdmin = currentRole === 'admin';
  const greeting = isAdmin ? 'Ringkasan Pengurus RW 05' : 'Shift Petugas Karang Taruna';
  const heroNote = isAdmin
    ? 'Pantau kas, stok, dan program sedekah warga dalam satu layar.'
    : 'Antrean jemputan dan setoran warga siap ditindaklanjuti.';

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar
          style={
            {
              '--background': '#FFFFFF',
              borderBottom: '1px solid #E2E8F0',
              padding: '4px 12px',
            } as React.CSSProperties
          }
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="dash-header-icon" aria-hidden="true">
                {isAdmin ? '👨‍💼' : '🛵'}
              </span>
              <div>
                <div className="dash-header-eyebrow">Bottle Hunter RW 05</div>
                <div className="dash-header-title">{currentUser.name}</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <NotificationCenter />
              <IonBadge color={isAdmin ? 'dark' : 'warning'} className="dash-header-badge">
                {isAdmin ? 'Admin RW' : 'Petugas'}
              </IonBadge>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        <div className={`dash-wrap ${isAdmin ? 'is-admin' : ''}`}>
          <section className="dash-hero">
            <div className="dash-hero-glow" aria-hidden="true" />
            <div className="dash-hero-copy">
              <span className="dash-hero-kicker">
                <IonIcon icon={sparklesOutline} /> Dashboard {isAdmin ? 'Admin' : 'Petugas'}
              </span>
              <strong>{greeting}</strong>
              <span>{heroNote}</span>
            </div>
            <div className="dash-hero-meta">
              <span className="dash-clock">
                <i aria-hidden="true" />
                {now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
              </span>
              <IonButton
                size="small"
                className="dash-hero-cta"
                onClick={() => navigate(isAdmin ? '/ledger' : '/setor')}
              >
                {isAdmin ? 'Transparansi' : 'Input Setoran'}
                <IonIcon slot="end" icon={arrowForwardOutline} />
              </IonButton>
            </div>
          </section>

          <DashboardStats role={isAdmin ? 'admin' : 'petugas'} />
          <PickupQueue />
          {isAdmin && <AdminOverview />}

          <section className="dash-feed">
            <div className="dash-section-head">
              <div>
                <strong>Aktivitas Terbaru RW 05</strong>
                <span>Semua transaksi warga yang tercatat di perangkat ini</span>
              </div>
              <IonIcon icon={peopleOutline} aria-hidden="true" />
            </div>
            <div className="dash-feed-list">
              {recent.map((activity, index) => (
                <div
                  key={activity.id}
                  className="dash-feed-row"
                  style={{ '--i': index } as React.CSSProperties}
                >
                  <span className="dash-feed-icon" aria-hidden="true">
                    {activity.type === 'deposit' ? '♻️' : activity.type === 'redeem' ? '🎁' : '❤️'}
                  </span>
                  <div className="dash-feed-body">
                    <strong>{activity.title}</strong>
                    <span>
                      {formatRelativeTime(
                        getActivityTimestamp(activity),
                        now.getTime()
                      )}
                    </span>
                  </div>
                  <strong className={activity.points >= 0 ? 'is-in' : 'is-out'}>
                    {activity.points >= 0 ? '+' : ''}
                    {activity.points.toLocaleString('id-ID')}
                  </strong>
                </div>
              ))}
            </div>
          </section>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Dashboard;
