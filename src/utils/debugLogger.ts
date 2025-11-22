// import { authAPI } from '../services/api'; // Not used in this file

interface LogData {
  level: 'info' | 'warn' | 'error';
  message: string;
  data?: any;
  timestamp?: string;
  token?: string;
}

class DebugLogger {
  private isEnabled: boolean = true;
  private logs: LogData[] = [];

  /**
   * Включает/выключает логирование
   */
  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  /**
   * Логирует сообщение
   */
  async log(level: 'info' | 'warn' | 'error', message: string, data?: any) {
    if (!this.isEnabled) return;

    const logEntry: LogData = {
      level,
      message,
      data,
      timestamp: new Date().toISOString(),
      token: 'tonemons_debug_2024' // Внутренний токен для безопасности
    };

    // Добавляем в локальный массив
    this.logs.push(logEntry);

    // Выводим в консоль (если доступна)
    if (typeof console !== 'undefined') {
      const consoleMethod = console[level] || console.log;
      consoleMethod(`[DEBUG] ${message}`, data || '');
    }

    // Отправляем на сервер
    try {
      await this.sendToServer(logEntry);
    } catch (error) {
      // Игнорируем ошибки отправки логов
      if (typeof console !== 'undefined') {
        console.warn('Failed to send log to server:', error);
      }
      // Не выбрасываем ошибку, чтобы не ломать приложение
    }
  }

  /**
   * Отправляет лог на сервер
   */
  private async sendToServer(logEntry: LogData) {
    try {
      // Используем fetch напрямую, чтобы не зависеть от authAPI
      const response = await fetch('https://api.tns.gimmeai.app/api/v1/debug/log', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(logEntry)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      // Игнорируем ошибки сети
      throw error;
    }
  }

  /**
   * Получает все логи
   */
  getLogs(): LogData[] {
    return [...this.logs];
  }

  /**
   * Очищает логи
   */
  clearLogs() {
    this.logs = [];
  }

  /**
   * Удобные методы
   */
  info(message: string, data?: any) {
    return this.log('info', message, data);
  }

  warn(message: string, data?: any) {
    return this.log('warn', message, data);
  }

  error(message: string, data?: any) {
    return this.log('error', message, data);
  }
}

// Создаем единственный экземпляр
export const debugLogger = new DebugLogger();

// Экспортируем по умолчанию для удобства
export default debugLogger;
