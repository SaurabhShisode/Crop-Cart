import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import { SessionProvider } from './lib/session';
import { ShopProvider } from './lib/shop';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <SessionProvider>
        <ShopProvider>
          <App />
          <Toaster
            position="top-center"
            containerStyle={{ top: 76 }}
            toastOptions={{
              duration: 3000,
              style: { background: '#0b5730', color: '#fff', fontWeight: 600, borderRadius: '999px', padding: '8px 16px' },
              success: { iconTheme: { primary: '#ffdb4d', secondary: '#0b5730' } },
              error: { iconTheme: { primary: '#ff8a6e', secondary: '#0b5730' } },
            }}
          />
        </ShopProvider>
      </SessionProvider>
    </BrowserRouter>
  </React.StrictMode>
);
