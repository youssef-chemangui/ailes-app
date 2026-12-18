import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';

import App from './App';
import { StoreProvider } from './data/store';
import './index.css';
import { ToastProvider } from './components/ui';

// Ouvert depuis le disque (file://), seules les adresses en # fonctionnent.
const Routeur = import.meta.env.MODE === 'fichier' ? HashRouter : BrowserRouter;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Routeur>
      <StoreProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </StoreProvider>
    </Routeur>
  </React.StrictMode>,
);
