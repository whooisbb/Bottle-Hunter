import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import {
  clipboardOutline,
  cubeOutline,
  giftOutline,
  heartOutline,
  homeOutline,
  locationOutline,
  peopleOutline,
  pieChartOutline,
  scaleOutline,
  walletOutline,
} from 'ionicons/icons';
import React from 'react';
import { Navigate, Route } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { UserRole } from './types';

/* Pages */
import AuditLog from './pages/AuditLog';
import Home from './pages/Home';
import Ledger from './pages/Ledger';
import Login from './pages/Login';
import ManageAccounts from './pages/ManageAccounts';
import ManageDropPoints from './pages/ManageDropPoints';
import ManageSembako from './pages/ManageSembako';
import Redeem from './pages/Redeem';
import RWTransparency from './pages/RWTransparency';
import Setor from './pages/Setor';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils */
import '@ionic/react/css/display.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';

/* Theme variables */
import './theme/variables.css';

setupIonicReact({
  mode: 'md', // Consistent, clean Material Design styling across all devices
});
/* Penjaga halaman: hanya peran di daftar `allow` yang boleh membuka halaman */
interface RoleGuardProps {
  allow: UserRole[];
  children: React.ReactElement;
}

const RoleGuard: React.FC<RoleGuardProps> = ({ allow, children }) => {
  const { currentRole } = useApp();

  // Belum login -> ke halaman login
  if (!currentRole) {
    return <Navigate to="/login" replace />;
  }
  // Peran tidak berhak -> kembali ke beranda
  if (!allow.includes(currentRole)) {
    return <Navigate to="/home" replace />;
  }
  return children;
};

interface TabConfig {
  tab: string;
  href: string;
  label: string;
  icon: string;
}

const getTabsForRole = (role: UserRole): TabConfig[] => {
  switch (role) {
    case 'operator':
      return [
        { tab: 'home', href: '/home', label: 'Dashboard', icon: homeOutline },
        { tab: 'manage-accounts', href: '/manage-accounts', label: 'Semua Akun', icon: peopleOutline },
        { tab: 'audit-log', href: '/audit-log', label: 'Audit Log', icon: clipboardOutline },
        { tab: 'kelola-sembako', href: '/kelola-sembako', label: 'Stok Sembako', icon: cubeOutline },
        { tab: 'ledger', href: '/ledger', label: 'Transparansi Kas', icon: pieChartOutline },
      ];
    case 'rw':
      return [
        { tab: 'home', href: '/home', label: 'Dashboard RW', icon: homeOutline },
        { tab: 'manage-accounts', href: '/manage-accounts', label: 'Akun RT', icon: peopleOutline },
        { tab: 'kelola-drop-point', href: '/kelola-drop-point', label: 'Drop Point', icon: locationOutline },
        { tab: 'kelola-sembako', href: '/kelola-sembako', label: 'Stok Sembako', icon: cubeOutline },
        { tab: 'rw-transparency', href: '/rw-transparency', label: 'Kas & Sedekah', icon: walletOutline },
      ];
    case 'rt':
      return [
        { tab: 'home', href: '/home', label: 'Dashboard RT', icon: homeOutline },
        { tab: 'manage-accounts', href: '/manage-accounts', label: 'Kelola Warga', icon: peopleOutline },
        { tab: 'setor', href: '/setor', label: 'Setor & Jemput', icon: scaleOutline },
        { tab: 'redeem', href: '/redeem', label: 'Sembako Warga', icon: giftOutline },
        { tab: 'ledger', href: '/ledger', label: 'Transparansi', icon: pieChartOutline },
      ];
    case 'petugas':
      return [
        { tab: 'home', href: '/home', label: 'Beranda', icon: homeOutline },
        { tab: 'setor', href: '/setor', label: 'Scan & Timbang', icon: scaleOutline },
        { tab: 'redeem', href: '/redeem', label: 'Katalog Sembako', icon: giftOutline },
        { tab: 'ledger', href: '/ledger', label: 'Kas RW', icon: pieChartOutline },
      ];
    default: // warga
      return [
        { tab: 'home', href: '/home', label: 'Beranda', icon: homeOutline },
        { tab: 'setor', href: '/setor', label: 'Setor', icon: scaleOutline },
        { tab: 'redeem', href: '/redeem', label: 'Tukar Sembako', icon: giftOutline },
        { tab: 'ledger', href: '/ledger', label: 'Transparansi', icon: pieChartOutline },
      ];
  }
};

const AppRoutes: React.FC = () => {
  const { currentRole } = useApp();

  // Normalize role to ensure valid tab configuration
  const activeRole: UserRole =
    currentRole && ['operator', 'rw', 'rt', 'petugas', 'warga'].includes(currentRole)
      ? currentRole
      : 'warga';

  const roleTabs = getTabsForRole(activeRole);

  return (
    <IonTabs>
      <IonRouterOutlet>
  <Route path="/login" element={<Login />} />
  <Route path="/home" element={<Home />} />
  <Route
    path="/setor"
    element={<RoleGuard allow={['rt', 'petugas', 'warga']}><Setor /></RoleGuard>}
  />
  <Route
    path="/redeem"
    element={<RoleGuard allow={['rt', 'petugas', 'warga']}><Redeem /></RoleGuard>}
  />
  <Route path="/tukar" element={<Navigate to="/redeem" replace />} />
  <Route
    path="/ledger"
    element={<RoleGuard allow={['operator', 'rt', 'petugas', 'warga']}><Ledger /></RoleGuard>}
  />
  <Route
    path="/manage-accounts"
    element={<RoleGuard allow={['operator', 'rw', 'rt']}><ManageAccounts /></RoleGuard>}
  />
  <Route
    path="/audit-log"
    element={<RoleGuard allow={['operator']}><AuditLog /></RoleGuard>}
  />
  <Route
    path="/kelola-sembako"
    element={<RoleGuard allow={['operator', 'rw']}><ManageSembako /></RoleGuard>}
  />
  <Route
    path="/kelola-drop-point"
    element={<RoleGuard allow={['rw']}><ManageDropPoints /></RoleGuard>}
  />
  <Route
    path="/rw-transparency"
    element={<RoleGuard allow={['rw']}><RWTransparency /></RoleGuard>}
  />
  <Route path="/" element={<Navigate to="/home" replace />} />
</IonRouterOutlet>

      {/* Persistent Bottom Tab Bar (Direct IonTabButton children with NO fragments) */}
      <IonTabBar slot="bottom" id="app-bottom-tab-bar">
        {roleTabs.map((item) => (
          <IonTabButton key={item.tab} tab={item.tab} href={item.href}>
            <IonIcon aria-hidden="true" icon={item.icon} />
            <IonLabel style={{ fontWeight: '700', fontSize: '11px', marginTop: '2px' }}>
              {item.label}
            </IonLabel>
          </IonTabButton>
        ))}
      </IonTabBar>
    </IonTabs>
  );
};

const App: React.FC = () => (
  <IonApp>
    <AppProvider>
      <IonReactRouter>
        <AppRoutes />
      </IonReactRouter>
    </AppProvider>
  </IonApp>
);

export default App;
