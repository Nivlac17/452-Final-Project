import React from 'react';
import { createRoot } from 'react-dom/client';
import DustSpeakersApp from './DustSpeakersApp';
import './site.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <DustSpeakersApp />
  </React.StrictMode>,
);
