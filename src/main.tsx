import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from '@/context/AuthContext';
import { AppConfigProvider } from '@/config/AppConfigContext';
import { CCMTimerProvider } from '@/context/CCMTimerContext';
import { CareManagementDataProvider } from '@/context/CareManagementDataContext';
import { ToastProvider } from '@/context/ToastContext';
import CMToastContainer from '@/components/care-management/shared/CMToast';
import App from './App';
import './styles/index.css';
import './design-system/styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <AppConfigProvider>
        <CCMTimerProvider>
          <CareManagementDataProvider>
            <ToastProvider>
              <App />
              <CMToastContainer />
            </ToastProvider>
          </CareManagementDataProvider>
        </CCMTimerProvider>
      </AppConfigProvider>
    </AuthProvider>
  </StrictMode>
);
