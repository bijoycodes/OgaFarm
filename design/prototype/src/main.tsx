import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './shared/styles/tokens.css';
import './shared/styles/components.css';
import './shared/styles/motion.css';
import './admin/styles.css';
import { AdminApp } from './admin/App';
import { AdminProvider } from './admin/state';

createRoot(document.getElementById('root')!).render(<StrictMode><AdminProvider><AdminApp /></AdminProvider></StrictMode>);
