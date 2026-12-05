import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AccountBar from './components/AccountBar';
import ComingSoon, { hasPreviewAccess } from './components/ComingSoon';
import DemoModeBanner from './components/DemoModeBanner';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root')!);

function render(allowed: boolean) {
  root.render(
    <React.StrictMode>
      {allowed ? (
        <>
          <DemoModeBanner />
          <AccountBar />
          <App />
        </>
      ) : (
        <ComingSoon />
      )}
    </React.StrictMode>
  );
}

hasPreviewAccess().then(render, () => render(false));
