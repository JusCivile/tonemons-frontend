import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authAPI } from '../services/api';
import { deviceDetection } from '../utils/deviceDetection';
import { debugLogger } from '../utils/debugLogger';

interface User {
  id: number;
  telegram_user_id: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  language_code: string;
  created_at: string;
  last_seen: string;
  sound_enabled: boolean;
  vibration_enabled: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing token in localStorage
    const savedToken = localStorage.getItem('authToken');
    if (savedToken) {
      setToken(savedToken);
      // Note: In a real app, you'd verify the token with the server
    }
    
    // Auto-authenticate with Telegram WebApp
    authenticateWithTelegram();
  }, []);

  const authenticateWithTelegram = async () => {
    try {
      console.log('🔥 AuthContext started - testing debug logger');
      await debugLogger.info('AuthContext started - testing debug logger');
      
      // Wait for Telegram WebApp to initialize
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Get full device info for debugging
      const deviceInfo = deviceDetection.getDeviceInfo();
      console.log('=== AUTHENTICATION DEBUG ===', deviceInfo);
      await debugLogger.info('=== AUTHENTICATION DEBUG ===', deviceInfo);
      
      // Check if we're in Telegram WebApp
      const isWebApp = deviceDetection.isTelegramWebApp();
      console.log('Is Telegram WebApp', { isWebApp });
      await debugLogger.info('Is Telegram WebApp', { isWebApp });
      
      if (isWebApp) {
        const initData = deviceDetection.getInitData();
        console.log('InitData info', { 
          length: initData ? initData.length : 0,
          preview: initData ? initData.substring(0, 100) + '...' : 'empty'
        });
        await debugLogger.info('InitData info', { 
          length: initData ? initData.length : 0,
          preview: initData ? initData.substring(0, 100) + '...' : 'empty'
        });
        
        if (initData) {
          console.log('Attempting authentication with initData...');
          await debugLogger.info('Attempting authentication with initData...');
          try {
            const response = await authAPI.verifyWebAppData({ initData });
            console.log('Authentication response', response);
            await debugLogger.info('Authentication response', response);
            
            // Дополнительная диагностика для проблемного пользователя
            if (response.user && response.user.telegram_user_id === '7387787') {
              console.log('🚨 PROBLEMATIC USER DETECTED:', response.user);
              await debugLogger.info('🚨 PROBLEMATIC USER DETECTED', response.user);
              console.log('🚨 User data:', {
                id: response.user.id,
                telegram_user_id: response.user.telegram_user_id,
                username: response.user.username,
                first_name: response.user.first_name,
                last_name: response.user.last_name,
                language_code: response.user.language_code,
                sound_enabled: response.user.sound_enabled,
                vibration_enabled: response.user.vibration_enabled
              });
              await debugLogger.info('🚨 User data details', {
                id: response.user.id,
                telegram_user_id: response.user.telegram_user_id,
                username: response.user.username,
                first_name: response.user.first_name,
                last_name: response.user.last_name,
                language_code: response.user.language_code,
                sound_enabled: response.user.sound_enabled,
                vibration_enabled: response.user.vibration_enabled
              });
              
              // Дополнительная проверка - попробуем загрузить данные пользователя
              try {
                console.log('🔍 Attempting to load user data for problematic user...');
                await debugLogger.info('🔍 Attempting to load user data for problematic user...');
                
                // Здесь можно добавить дополнительные API вызовы для проверки
                // Например, загрузка ботов, кошелька и т.д.
                
              } catch (userDataError) {
                console.error('🚨 Error loading user data:', userDataError);
                await debugLogger.error('🚨 Error loading user data:', userDataError);
              }
            }
            
            setUser(response.user);
            setToken(response.access_token);
            localStorage.setItem('authToken', response.access_token);
            console.log('✅ Authentication successful!');
            await debugLogger.info('✅ Authentication successful!');
          } catch (apiError) {
            console.error('❌ API authentication failed', apiError);
            await debugLogger.error('❌ API authentication failed', apiError);
            throw apiError;
          }
        } else {
          console.warn('❌ Telegram WebApp detected but initData is empty. This might be a bot configuration issue.');
          await debugLogger.warn('❌ Telegram WebApp detected but initData is empty. This might be a bot configuration issue.');
        }
      } else {
        console.warn('❌ Not in Telegram WebApp environment. Please access through Telegram bot.');
        await debugLogger.warn('❌ Not in Telegram WebApp environment. Please access through Telegram bot.');
      }
    } catch (error) {
      console.error('❌ Authentication failed', error);
      await debugLogger.error('❌ Authentication failed', error);
    } finally {
      console.log('🏁 Setting isLoading to false');
      await debugLogger.info('🏁 Setting isLoading to false');
      setIsLoading(false);
    }
  };

  const login = async () => {
    await authenticateWithTelegram();
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('authToken');
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...userData });
    }
  };

  const isAuthenticated = !!user && !!token;
  
  // Логируем состояние аутентификации
  useEffect(() => {
    console.log('🔍 Auth state changed:', {
      hasUser: !!user,
      hasToken: !!token,
      isAuthenticated,
      isLoading
    });
    debugLogger.info('Auth state changed', {
      hasUser: !!user,
      hasToken: !!token,
      isAuthenticated,
      isLoading
    });
  }, [user, token, isAuthenticated, isLoading]);

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated,
    isLoading,
    login,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
