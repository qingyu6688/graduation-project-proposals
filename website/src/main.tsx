import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Home } from './pages/Home';
import { ErrorBoundary } from './components/ErrorBoundary';
import './styles/global.css';
import './styles/reader.css';
import './styles/collections.css';
import './styles/modules.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode><ErrorBoundary><Home /></ErrorBoundary></StrictMode>,
);
