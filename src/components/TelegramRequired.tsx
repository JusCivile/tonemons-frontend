import React from 'react';
import { useTranslation } from 'react-i18next';
import useDeviceDetection from '../hooks/useDeviceDetection';

const TelegramRequired: React.FC = () => {
  const { t } = useTranslation();
  const deviceInfo = useDeviceDetection();
  
  // Проверяем DEBUG режим
  const isDebugMode = process.env.REACT_APP_DEBUG === 'true';

  if (isDebugMode) {
    return (
      <div className="page-section bg-gradient-to-b from-blue-50 to-indigo-100 p-2">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-200">
            <div className="text-4xl mb-4">🔧</div>
            <h1 className="text-lg font-bold text-gray-900 mb-4">
              DEBUG MODE - Device Detection Info
            </h1>
            
            <div className="space-y-4 mb-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <h3 className="font-semibold text-gray-800 mb-2 text-sm">Device Information</h3>
                <div className="space-y-1 text-xs text-gray-700">
                  <div><strong>Platform:</strong> {deviceInfo.platform}</div>
                  <div><strong>WebApp:</strong> {deviceInfo.isWebApp ? '✅ Yes' : '❌ No'}</div>
                  <div><strong>Mobile Device:</strong> {deviceInfo.isMobile ? '✅ Yes' : '❌ No'}</div>
                  <div><strong>Desktop:</strong> {deviceInfo.isDesktop ? '✅ Yes' : '❌ No'}</div>
                  <div><strong>iOS:</strong> {deviceInfo.isIOS ? '✅ Yes' : '❌ No'}</div>
                  <div><strong>Android:</strong> {deviceInfo.isAndroid ? '✅ Yes' : '❌ No'}</div>
                  <div><strong>Language:</strong> {deviceInfo.language}</div>
                  <div><strong>InitData:</strong> {deviceInfo.initData ? '✅ Present' : '❌ Empty'}</div>
                  <div><strong>Version Supported:</strong> {deviceInfo.isVersionSupported ? '✅ Yes' : '❌ No'}</div>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-lg p-3">
                <h3 className="font-semibold text-gray-800 mb-2 text-sm">User Data</h3>
                {deviceInfo.userData ? (
                  <div className="space-y-1 text-xs text-gray-700">
                    <div><strong>ID:</strong> {deviceInfo.userData.id}</div>
                    <div><strong>First Name:</strong> {deviceInfo.userData.first_name}</div>
                    <div><strong>Last Name:</strong> {deviceInfo.userData.last_name || 'N/A'}</div>
                    <div><strong>Username:</strong> @{deviceInfo.userData.username || 'N/A'}</div>
                    <div><strong>Language:</strong> {deviceInfo.userData.language_code}</div>
                  </div>
                ) : (
                  <div className="text-xs text-gray-500">No user data available</div>
                )}
              </div>
            </div>
            
            <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-200 mb-4">
              <h3 className="font-semibold text-yellow-800 mb-2 text-sm">Debug Information</h3>
              <div className="text-xs text-yellow-700 space-y-1">
                <div><strong>User Agent:</strong> {navigator.userAgent.substring(0, 100)}...</div>
                <div><strong>Current URL:</strong> {window.location.href}</div>
                <div><strong>Timestamp:</strong> {new Date().toISOString()}</div>
              </div>
            </div>
            
            <details className="mb-4">
              <summary className="cursor-pointer font-semibold text-gray-800 mb-2 text-sm">
                Full Device Info (JSON)
              </summary>
              <pre className="bg-gray-100 p-2 rounded-lg text-xs overflow-auto max-h-32">
                {JSON.stringify(deviceInfo.getDeviceInfo(), null, 2)}
              </pre>
            </details>
            
            <div className="bg-red-50 rounded-lg p-3 border border-red-200">
              <h3 className="font-semibold text-red-800 mb-2 text-sm">Authentication Issue</h3>
              <div className="text-xs text-red-700 space-y-1">
                {!deviceInfo.isWebApp && (
                  <div>❌ <strong>Not in Telegram WebApp environment</strong> - Please access through Telegram bot</div>
                )}
                {deviceInfo.isWebApp && !deviceInfo.initData && (
                  <div>❌ <strong>WebApp detected but initData is empty</strong> - This might be a bot configuration issue</div>
                )}
                {deviceInfo.isWebApp && deviceInfo.initData && (
                  <div>✅ <strong>WebApp and initData detected</strong> - Authentication should work</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Обычный режим без DEBUG
  return (
    <div className="page-section bg-gradient-to-b from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-md mx-auto text-center">
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
          <div className="text-6xl mb-6">📱</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {t('telegram_required.title', 'Access Required')}
          </h1>
          <p className="text-gray-600 mb-6">
            {t('telegram_required.message', 'Please access this app through the Telegram bot to continue.')}
          </p>
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <p className="text-sm text-blue-800">
              {t('telegram_required.instruction', 'Open the Telegram bot and use the /start command to access the game.')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TelegramRequired;
