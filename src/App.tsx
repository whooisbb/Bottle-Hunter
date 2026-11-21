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
  giftOutline,
  homeOutline,
  pieChartOutline,
  receiptOutline,
  scaleOutline,
} from 'ionicons/icons';
import React from 'react';
import { Navigate, Route, useLocation } from 'react-router-dom';

import { AppProvider } from './context/AppContext';
/* Pages */
import Home from './pages/Home';
import Ledger from './pages/Ledger';
import Login from './pages/Login';
import Redeem from './pages/Redeem';
import Riwayat from './pages/Riwayat';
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

const AppRoutes: React.FC = () => {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />} />
        <Route path="/setor" element={<Setor />} />
        <Route path="/redeem" element={<Redeem />} />
        <Route path="/ledger" element={<Ledger />} />
        <Route path="/riwayat" element={<Riwayat />} />
        <Route path="/" element={<Navigate to="/home" replace />} />
      </IonRouterOutlet>

      <IonTabBar
        slot="bottom"
        style={{
          display: isLoginPage ? 'none' : 'flex',
          height: '64px',
          borderTop: '1px solid #E2E8F0',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.03)',
        }}
      >
        <IonTabButton tab="home" href="/home">
          <IonIcon aria-hidden="true" icon={homeOutline} />
          <IonLabel style={{ fontWeight: '700', fontSize: '10px', marginTop: '2px' }}>
            Beranda
          </IonLabel>
        </IonTabButton>

        <IonTabButton tab="setor" href="/setor">
          <IonIcon aria-hidden="true" icon={scaleOutline} />
          <IonLabel style={{ fontWeight: '700', fontSize: '10px', marginTop: '2px' }}>
            Setor
          </IonLabel>
        </IonTabButton>

        <IonTabButton tab="redeem" href="/redeem">
          <IonIcon aria-hidden="true" icon={giftOutline} />
          <IonLabel style={{ fontWeight: '700', fontSize: '10px', marginTop: '2px' }}>
            Tukar Sembako
          </IonLabel>
        </IonTabButton>

        <IonTabButton tab="ledger" href="/ledger">
          <IonIcon aria-hidden="true" icon={pieChartOutline} />
          <IonLabel style={{ fontWeight: '700', fontSize: '10px', marginTop: '2px' }}>
            Transparansi
          </IonLabel>
        </IonTabButton>

        <IonTabButton tab="riwayat" href="/riwayat">
          <IonIcon aria-hidden="true" icon={receiptOutline} />
          <IonLabel style={{ fontWeight: '700', fontSize: '10px', marginTop: '2px' }}>
            Riwayat
          </IonLabel>
        </IonTabButton>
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
