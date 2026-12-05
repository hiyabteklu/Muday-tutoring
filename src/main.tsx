import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AccountBar from './components/AccountBar';
import DemoModeBanner from './components/DemoModeBanner';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <>
      <DemoModeBanner />
      <AccountBar />
      <App />
    </>
  </React.StrictMode>
);
