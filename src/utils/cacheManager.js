// src/utils/cacheManager.js

/**
 * Менеджер кэша для агрессивной очистки всех видов кэша
 */
class CacheManager {
  constructor() {
    this.buildVersion = this.generateBuildVersion();
    this.problematicFileHashes = ['Cs5uW1ZP', 'C563D_Dq']; // Добавьте ваши проблемные хеши
  }

  /**
   * Генерирует версию билда на основе даты
   */
  generateBuildVersion() {
    return new Date().toISOString().slice(0, 10).replace(/-/g, '');
  }

  /**
   * Агрессивная очистка всех видов кэша
   */
  async aggressiveCacheClear() {
    console.log('🧹 Starting aggressive cache clear...');
    
    try {
      // 1. Очищаем Cache API
      await this.clearCacheAPI();
      
      // 2. Очищаем localStorage
      this.clearLocalStorage();
      
      // 3. Очищаем sessionStorage
      this.clearSessionStorage();
      
      // 4. Очищаем IndexedDB
      await this.clearIndexedDB();
      
      // 5. Очищаем WebSQL (если доступен)
      this.clearWebSQL();
      
      // 6. Очищаем кэш изображений
      this.clearImageCache();
      
      console.log('✅ Aggressive cache clear completed');
      return true;
    } catch (error) {
      console.error('❌ Error during aggressive cache clear:', error);
      return false;
    }
  }

  /**
   * Очистка Cache API
   */
  async clearCacheAPI() {
    if ('caches' in window) {
      try {
        const cacheNames = await caches.keys();
        console.log('🗑️ Found caches to clear:', cacheNames);
        
        const deletePromises = cacheNames.map(name => {
          console.log('Deleting cache:', name);
          return caches.delete(name);
        });
        
        await Promise.all(deletePromises);
        console.log('✅ Cache API cleared');
      } catch (error) {
        console.warn('⚠️ Cache API cleanup failed:', error);
      }
    }
  }

  /**
   * Очистка localStorage
   */
  clearLocalStorage() {
    try {
      // Полная очистка
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          keysToRemove.push(key);
        }
      }
      
      keysToRemove.forEach(key => localStorage.removeItem(key));
      console.log('✅ localStorage cleared:', keysToRemove.length, 'keys');
    } catch (error) {
      console.warn('⚠️ localStorage cleanup failed:', error);
    }
  }

  /**
   * Селективная очистка localStorage (только проблемные ключи)
   */
  selectiveLocalStorageClear() {
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && this.isProblematicKey(key)) {
          keysToRemove.push(key);
        }
      }
      
      if (keysToRemove.length > 0) {
        keysToRemove.forEach(key => localStorage.removeItem(key));
        console.log('✅ Selective localStorage clear:', keysToRemove);
      }
    } catch (error) {
      console.warn('⚠️ Selective localStorage cleanup failed:', error);
    }
  }

  /**
   * Проверяет, является ли ключ проблемным
   */
  isProblematicKey(key) {
    const problematicPatterns = [
      'vite',
      'cache',
      'temp',
      'old',
      ...this.problematicFileHashes
    ];
    
    return problematicPatterns.some(pattern => key.includes(pattern));
  }

  /**
   * Очистка sessionStorage
   */
  clearSessionStorage() {
    try {
      sessionStorage.clear();
      console.log('✅ sessionStorage cleared');
    } catch (error) {
      console.warn('⚠️ sessionStorage cleanup failed:', error);
    }
  }

  /**
   * Очистка IndexedDB
   */
  async clearIndexedDB() {
    if ('indexedDB' in window) {
      try {
        const databases = await indexedDB.databases();
        const deletePromises = databases.map(db => {
          console.log('Deleting IndexedDB:', db.name);
          return indexedDB.deleteDatabase(db.name);
        });
        
        await Promise.all(deletePromises);
        console.log('✅ IndexedDB cleared');
      } catch (error) {
        console.warn('⚠️ IndexedDB cleanup failed:', error);
      }
    }
  }

  /**
   * Очистка WebSQL (устаревший API)
   */
  clearWebSQL() {
    if ('openDatabase' in window) {
      try {
        console.log('🗑️ WebSQL detected, attempting cleanup...');
        // WebSQL устарел, но может быть доступен в старых браузерах
      } catch (error) {
        console.warn('⚠️ WebSQL cleanup failed:', error);
      }
    }
  }

  /**
   * Очистка кэша изображений
   */
  clearImageCache() {
    if ('clearImageCache' in window) {
      try {
        window.clearImageCache();
        console.log('✅ Image cache cleared');
      } catch (error) {
        console.warn('⚠️ Image cache cleanup failed:', error);
      }
    }
  }

  /**
   * Принудительная очистка кэша при первом запуске
   */
  forceCacheClear() {
    console.log('🚀 Force clearing all caches on first load...');
    
    // Защита от циклических перезагрузок
    const reloadCountKey = 'reloadCount';
    const maxReloads = 3;
    const currentReloads = parseInt(localStorage.getItem(reloadCountKey) || '0');
    
    if (currentReloads >= maxReloads) {
      console.warn('⚠️ Maximum reload attempts reached, stopping cache clear cycle');
      localStorage.removeItem(reloadCountKey);
      return;
    }
    
    // Проверяем, была ли уже выполнена очистка сегодня
    const cacheClearedKey = `cacheCleared_${this.buildVersion}`;
    const wasCleared = localStorage.getItem(cacheClearedKey);
    
    // Проверяем параметры принудительной очистки
    const urlParams = new URLSearchParams(window.location.search);
    const forceClear = urlParams.get('force') || urlParams.get('emergency') || urlParams.get('clear');
    
    if (!wasCleared || forceClear) {
      console.log('🔄 First load or force clear detected, performing aggressive cache clear...');
      
      // Увеличиваем счетчик перезагрузок
      localStorage.setItem(reloadCountKey, (currentReloads + 1).toString());
      
      // Выполняем агрессивную очистку
      this.aggressiveCacheClear();
      
      // Отмечаем, что очистка была выполнена
      localStorage.setItem(cacheClearedKey, 'true');
      
      // Убираем параметры из URL
      if (forceClear) {
        this.cleanUrl();
      }
      
      // Принудительная перезагрузка только если не достигли лимита
      if (currentReloads < maxReloads - 1) {
        console.log('🔄 Forcing page reload after cache clear...');
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        console.log('⚠️ Last reload attempt, not reloading again');
        localStorage.removeItem(reloadCountKey);
      }
    } else {
      console.log('✅ Cache already cleared today, performing light cleanup...');
      this.lightCleanup();
      // Сбрасываем счетчик перезагрузок если кэш уже очищен
      localStorage.removeItem(reloadCountKey);
    }
  }

  /**
   * Легкая очистка (только старые кэши)
   */
  async lightCleanup() {
    try {
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        const oldCaches = cacheNames.filter(name => 
          name.includes('vite') || 
          name.includes('cache') || 
          name.includes('temp') ||
          name.includes('old')
        );
        
        if (oldCaches.length > 0) {
          console.log('🗑️ Found old caches, clearing them:', oldCaches);
          await Promise.all(oldCaches.map(name => caches.delete(name)));
        }
      }
      
      // Селективная очистка localStorage
      this.selectiveLocalStorageClear();
    } catch (error) {
      console.warn('⚠️ Light cleanup failed:', error);
    }
  }

  /**
   * Очистка URL от параметров очистки
   */
  cleanUrl() {
    try {
      const cleanUrl = new URL(window.location);
      cleanUrl.searchParams.delete('force');
      cleanUrl.searchParams.delete('emergency');
      cleanUrl.searchParams.delete('clear');
      window.history.replaceState({}, '', cleanUrl);
    } catch (error) {
      console.warn('⚠️ URL cleanup failed:', error);
    }
  }

  /**
   * Детекция проблемного аккаунта
   */
  detectProblematicAccount() {
    const checks = {
      hasOldCache: false,
      hasLoadingIssues: false,
      hasMimeTypeErrors: false,
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      timestamp: new Date().toISOString()
    };
    
    // Проверяем старые кэши
    if ('caches' in window) {
      caches.keys().then((names) => {
        const oldCaches = names.filter(name => 
          name.includes('vite') && 
          !name.includes(this.buildVersion)
        );
        checks.hasOldCache = oldCaches.length > 0;
        
        if (checks.hasOldCache) {
          console.log('⚠️ Problematic account detected: old caches found');
          localStorage.setItem('isProblematicAccount', 'true');
          localStorage.setItem('problematicAccountReason', 'old_caches');
        } else {
          console.log('✅ Normal account detected: no old caches');
          localStorage.setItem('isProblematicAccount', 'false');
        }
      });
    }
    
    return checks;
  }

  /**
   * Проверка на старые файлы
   */
  checkForOldFiles(src) {
    const hasOldFile = this.problematicFileHashes.some(hash => src.includes(hash));
    
    if (hasOldFile) {
      console.error('🚨 OLD FILE DETECTED:', src);
      this.emergencyCacheClear();
      return true;
    }
    
    return false;
  }

  /**
   * Экстренная очистка кэша
   */
  emergencyCacheClear() {
    console.log('🚨 EMERGENCY CACHE CLEAR!');
    
    // Защита от циклических перезагрузок
    const emergencyCountKey = 'emergencyCount';
    const maxEmergencyReloads = 2;
    const currentEmergencyReloads = parseInt(localStorage.getItem(emergencyCountKey) || '0');
    
    if (currentEmergencyReloads >= maxEmergencyReloads) {
      console.warn('⚠️ Maximum emergency reload attempts reached, stopping emergency cycle');
      localStorage.removeItem(emergencyCountKey);
      return;
    }
    
    // Очищаем все кэши
    this.aggressiveCacheClear();
    
    // Увеличиваем счетчик экстренных перезагрузок
    localStorage.setItem(emergencyCountKey, (currentEmergencyReloads + 1).toString());
    
    // Принудительная перезагрузка с параметром очистки только если не достигли лимита
    if (currentEmergencyReloads < maxEmergencyReloads - 1) {
      const currentUrl = new URL(window.location);
      currentUrl.searchParams.set('emergency', Date.now());
      console.log('🔄 Emergency page reload with cache clear...');
      window.location.href = currentUrl.toString();
    } else {
      console.log('⚠️ Last emergency reload attempt, not reloading again');
      localStorage.removeItem(emergencyCountKey);
    }
  }

  /**
   * Проверка на черный экран
   */
  checkBlackScreen(attempt = 1) {
    const root = document.getElementById('root');
    const hasContent = root && root.children.length > 0;
    
    if (!hasContent && attempt <= 2) { // Уменьшили количество попыток
      console.warn(`🚨 BLACK SCREEN DETECTED (attempt ${attempt})! Performing emergency cache clear...`);
      this.emergencyCacheClear();
    } else if (hasContent) {
      console.log('✅ Content loaded successfully, no black screen detected');
    } else {
      console.warn('⚠️ Black screen detected but max attempts reached, stopping');
    }
  }

  /**
   * Инициализация системы очистки кэша
   */
  init() {
    console.log('🚀 Initializing cache management system...');
    
    // Детекция проблемного аккаунта
    this.detectProblematicAccount();
    
    // Принудительная очистка кэша
    this.forceCacheClear();
    
    // Установка обработчиков ошибок
    this.setupErrorHandlers();
    
    // Проверка на черный экран
    this.setupBlackScreenCheck();
    
    console.log('✅ Cache management system initialized');
  }

  /**
   * Установка обработчиков ошибок
   */
  setupErrorHandlers() {
    // Обработка ошибок загрузки ресурсов
    window.addEventListener('error', (event) => {
      if (event.target && (event.target.tagName === 'SCRIPT' || event.target.tagName === 'LINK' || event.target.tagName === 'IMG')) {
        console.error('🚨 Resource load error:', {
          tag: event.target.tagName,
          src: event.target.src || event.target.href,
          error: event.error,
          timestamp: new Date().toISOString()
        });
        
        // Проверяем на старые файлы
        if (event.target.src && this.checkForOldFiles(event.target.src)) {
          return;
        }
        
        // При любой ошибке загрузки ресурса выполняем агрессивную очистку кэша
        console.log('🔄 Resource load error detected, performing aggressive cache clear...');
        this.aggressiveCacheClear();
        
        // Пытаемся перезагрузить ресурс с cache buster
        if (event.target.src && !event.target.src.includes('_t=')) {
          const target = event.target;
          const originalSrc = target.src;
          target.src = originalSrc + (originalSrc.includes('?') ? '&' : '?') + '_t=' + Date.now();
          console.log('🔄 Attempting to reload resource with cache buster:', target.src);
        }
        
        // Если это критический ресурс, перезагружаем страницу
        if (event.target.tagName === 'SCRIPT' || event.target.tagName === 'LINK') {
          console.log('🔄 Critical resource load error, forcing page reload...');
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        }
      }
    }, true);

    // Обработка необработанных промисов
    window.addEventListener('unhandledrejection', (event) => {
      const isProblematicAccount = localStorage.getItem('isProblematicAccount') === 'true';
      
      console.error('🚨 Unhandled promise rejection:', {
        reason: event.reason,
        isProblematicAccount,
        timestamp: new Date().toISOString()
      });
      
      // Для проблемных аккаунтов пытаемся исправить ошибки загрузки модулей
      if (isProblematicAccount && event.reason && (
        event.reason.message?.includes('Loading chunk') ||
        event.reason.message?.includes('Loading CSS chunk') ||
        event.reason.message?.includes('MIME type')
      )) {
        console.log('🔄 Module loading error detected on problematic account, attempting to fix');
        
        const reloadKey = 'hasReloadedForModuleError';
        if (!localStorage.getItem(reloadKey)) {
          localStorage.setItem(reloadKey, 'true');
          console.log('🔄 Reloading page to fix module loading error');
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        } else {
          console.log('⚠️ Already reloaded once, not reloading again');
        }
      }
    });
  }

  /**
   * Установка проверки на черный экран
   */
  setupBlackScreenCheck() {
    // Проверяем через 1, 2 и 3 секунды
    setTimeout(() => this.checkBlackScreen(1), 1000);
    setTimeout(() => this.checkBlackScreen(2), 2000);
    setTimeout(() => this.checkBlackScreen(3), 3000);
  }
}

// Создаем экземпляр и экспортируем
const cacheManager = new CacheManager();
export default cacheManager;
