import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppConfigProvider } from '@/config/AppConfigContext';
import App from './App';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppConfigProvider>
      <App />
    </AppConfigProvider>
  </StrictMode>
);
