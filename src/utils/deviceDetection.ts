import WebApp from '@twa-dev/sdk';
import { isMobile } from 'react-device-detect';

/**
 * Утилиты для определения типа устройства и окружения
 */
export const deviceDetection = {
  /**
   * Проверяет, запущено ли приложение в Telegram WebApp
   * @returns {boolean} true если это Telegram WebApp
   */
  isTelegramWebApp: (): boolean => {
    try {
      // Проверяем наличие WebApp объекта
      const hasWebApp = !!WebApp;
      
      // Проверяем наличие данных инициализации в WebApp
      const hasWebAppData = WebApp?.initDataUnsafe && Object.keys(WebApp.initDataUnsafe).length > 0;
      
      // Проверяем наличие initData в URL
      const hash = window.location.hash;
      const hasUrlData = hash.includes('tgWebAppData=');
      
      // Проверяем user agent на наличие Telegram
      const userAgent = navigator.userAgent.toLowerCase();
      const isTelegramUserAgent = userAgent.includes('telegram') || userAgent.includes('tma');
      
      const isWebApp = hasWebApp && (hasWebAppData || hasUrlData || isTelegramUserAgent);
      
      console.log('WebApp detection:', {
        hasWebApp,
        hasWebAppData,
        hasUrlData,
        isTelegramUserAgent,
        platform: WebApp?.platform,
        finalResult: isWebApp
      });
      
      return isWebApp;
    } catch (error) {
      console.error('Error detecting WebApp:', error);
      return false;
    }
  },

  /**
   * Проверяет, является ли устройство мобильным
   * @returns {boolean} true если мобильное устройство
   */
  isMobileDevice: (): boolean => {
    try {
      // Проверяем через react-device-detect
      const isMobileDevice = isMobile;
      
      // Дополнительная проверка через WebApp платформу
      const isMobilePlatform = WebApp?.platform === 'ios' || WebApp?.platform === 'android';
      
      // Проверяем через user agent (дополнительная проверка)
      const userAgent = navigator.userAgent.toLowerCase();
      const isMobileUserAgent = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
      
      const result = isMobileDevice || isMobilePlatform || isMobileUserAgent;
      
      console.log('Mobile detection:', {
        isMobileDevice,
        isMobilePlatform,
        isMobileUserAgent,
        finalResult: result,
        platform: WebApp?.platform
      });
      
      return result;
    } catch (error) {
      console.error('Error detecting mobile device:', error);
      return false;
    }
  },

  /**
   * Получает платформу устройства
   * @returns {string} платформа ('ios', 'android', 'tdesktop', 'macos', 'weba')
   */
  getPlatform: (): string => {
    try {
      let platform = WebApp?.platform;
      
      // Если WebApp платформа не определена, определяем по user agent
      if (!platform) {
        const userAgent = navigator.userAgent.toLowerCase();
        if (/iphone|ipad|ipod/.test(userAgent)) {
          platform = 'ios';
        } else if (/android/.test(userAgent)) {
          platform = 'android';
        } else if (/macintosh|mac os x/.test(userAgent)) {
          platform = 'macos';
        } else if (/windows/.test(userAgent)) {
          platform = 'tdesktop';
        } else {
          platform = 'weba';
        }
      }
      
      console.log('Platform detected:', platform);
      return platform;
    } catch (error) {
      console.error('Error getting platform:', error);
      return 'weba';
    }
  },

  /**
   * Проверяет, является ли устройство десктопом
   * @returns {boolean} true если десктоп
   */
  isDesktop: (): boolean => {
    try {
      const platform = WebApp?.platform;
      const isMobileDevice = isMobile;
      
      // Десктоп если это tdesktop, macos или не мобильное устройство
      const result = platform === 'tdesktop' || platform === 'macos' || !isMobileDevice;
      
      console.log('Desktop detection:', {
        platform,
        isMobileDevice,
        isDesktop: result
      });
      
      return result;
    } catch (error) {
      console.error('Error detecting desktop:', error);
      return false;
    }
  },

  /**
   * Получает данные пользователя из Telegram
   * @returns {object|null} данные пользователя или null
   */
  getUserData: () => {
    try {
      const userData = WebApp?.initDataUnsafe?.user || null;
      console.log('User data:', userData);
      return userData;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  },

  /**
   * Получает язык пользователя
   * @returns {string} код языка
   */
  getLanguage: (): string => {
    try {
      const language = WebApp?.initDataUnsafe?.user?.language_code || 'en';
      console.log('Language detected:', language);
      return language;
    } catch (error) {
      console.error('Error getting language:', error);
      return 'en';
    }
  },

  /**
   * Проверяет версию WebApp
   * @param {string} minVersion минимальная версия (например '8.0')
   * @returns {boolean} true если версия поддерживается
   */
  isVersionSupported: (minVersion: string = '8.0'): boolean => {
    try {
      const isSupported = WebApp?.isVersionAtLeast?.(minVersion) || false;
      console.log('Version check:', {
        currentVersion: WebApp?.version,
        minVersion,
        isSupported
      });
      return isSupported;
    } catch (error) {
      console.error('Error checking version:', error);
      return false;
    }
  },

  /**
   * Получает initData
   * @returns {string} initData или пустая строка
   */
  getInitData: (): string => {
    try {
      // Сначала пробуем получить из WebApp
      let initData = WebApp?.initData || '';
      
      // Если в WebApp нет, пробуем из URL hash
      if (!initData) {
        const hash = window.location.hash;
        const tgWebAppDataMatch = hash.match(/#tgWebAppData=(.+)/);
        if (tgWebAppDataMatch) {
          initData = decodeURIComponent(tgWebAppDataMatch[1]);
          console.log('InitData found in URL hash:', initData ? 'present' : 'empty');
        }
      }
      
      // Если все еще нет, пробуем из URL search params
      if (!initData) {
        const urlParams = new URLSearchParams(window.location.search);
        initData = urlParams.get('tgWebAppData') || '';
        console.log('InitData found in URL params:', initData ? 'present' : 'empty');
      }
      
      console.log('Final InitData:', initData ? 'present' : 'empty');
      return initData;
    } catch (error) {
      console.error('Error getting initData:', error);
      return '';
    }
  },

  /**
   * Получает полную информацию об устройстве
   * @returns {object} объект с полной информацией
   */
  getDeviceInfo: () => {
    try {
      const info = {
        isWebApp: deviceDetection.isTelegramWebApp(),
        isMobile: deviceDetection.isMobileDevice(),
        isDesktop: deviceDetection.isDesktop(),
        platform: deviceDetection.getPlatform(),
        version: WebApp?.version || 'unknown',
        userData: deviceDetection.getUserData(),
        language: deviceDetection.getLanguage(),
        initData: deviceDetection.getInitData(),
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString()
      };
      
      console.log('Full device info:', info);
      return info;
    } catch (error) {
      console.error('Error getting device info:', error);
      return {
        isWebApp: false,
        isMobile: false,
        isDesktop: true,
        platform: 'weba',
        version: 'unknown',
        userData: null,
        language: 'en',
        initData: '',
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }
};

// Экспортируем по умолчанию для удобства
export default deviceDetection;
