import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import './i18n/config';
import WebApp from '@twa-dev/sdk';
import cacheManager from './utils/cacheManager';

// Declare global types for Telegram WebApp
declare global {
  interface Window {
    Telegram?: {
      WebApp?: any;
    };
    playSound?: (sound: string) => void;
    vibrate?: (pattern: number | number[]) => void;
  }
}

// Initialize Telegram WebApp
WebApp.ready();

// Инициализация системы очистки кэша (временно отключено)
// cacheManager.init();

// Глобальная обработка ошибок JavaScript
window.addEventListener('error', (event) => {
  console.error('🚨 Global JavaScript Error:', event.error);
  
  // Отправляем ошибку на сервер
  fetch('/api/v1/debug/log', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      level: 'error',
      message: 'Global JavaScript Error',
      data: {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        stack: event.error?.stack,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
      }
    })
  }).catch(err => console.error('Failed to log error to server:', err));
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('🚨 Unhandled Promise Rejection:', event.reason);
  
  // Отправляем ошибку на сервер
  fetch('/api/v1/debug/log', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      level: 'error',
      message: 'Unhandled Promise Rejection',
      data: {
        reason: event.reason?.toString(),
        stack: event.reason?.stack,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
      }
    })
  }).catch(err => console.error('Failed to log error to server:', err));
});

// Настройка для мобильных устройств
if (
  WebApp.isVersionAtLeast('8.0') &&
  (WebApp.platform === 'ios' || WebApp.platform === 'android')
) {
  WebApp.requestFullscreen();
}

if (WebApp.isVersionAtLeast('8.0')) {
  WebApp.expand();
  WebApp.enableClosingConfirmation();
  WebApp.disableVerticalSwipes();
  
  // Настройка цветов
  const bgColor = '#2a3449';
  WebApp.setHeaderColor(bgColor);
  WebApp.setBackgroundColor(bgColor);
  WebApp.setBottomBarColor(bgColor);
}

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
