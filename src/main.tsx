import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import LmsApp from '@/lms/LmsApp';
import './styles/index.css';
import './design-system/styles/index.css';
import './lms/styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LmsApp />
  </StrictMode>
);
