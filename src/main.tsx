// src/main.tsx (YENİ HALİ)

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// DApp Kit ve Enoki importları
import { WalletProvider } from '@mysten/dapp-kit';
import { EnokiProvider } from '@mysten/enoki/react'; 
import '@mysten/dapp-kit/dist/index.css';

// Client ID'mizi import ediyoruz
// (constants.ts'i daha önce oluşturmuştuk)
import { ENOKI_CLIENT_ID } from './constants.ts'; 

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* EnokiProvider'ı WalletProvider'ın dışına (en dışa) sarıyoruz */}
    <EnokiProvider clientID={ENOKI_CLIENT_ID}> 
      <WalletProvider>
        <App />
      </WalletProvider>
    </EnokiProvider>
  </React.StrictMode>,
);