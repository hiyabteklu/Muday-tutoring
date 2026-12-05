import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AccountBar from './components/AccountBar';
import ComingSoon, { hasPreviewAccess } from './components/ComingSoon';
import DemoModeBanner from './components/DemoModeBanner';
import FileLab from './components/FileLab';
import './index.css';

const root = ReactDOM.createRoot(document.getElementById('root')!);

function render(allowed: boolean) {
  const lab = new URLSearchParams(window.location.search).get('lab') === 'files';
  root.render(
    <React.StrictMode>
      {!allowed ? (
        <ComingSoon />
      ) : lab ? (
        <FileLab />
      ) : (
        <>
          <DemoModeBanner />
          <AccountBar />
          <App />
        </>
      )}
    </React.StrictMode>
  );
}

hasPreviewAccess().then(render, () => render(false));
