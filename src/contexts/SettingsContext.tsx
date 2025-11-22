import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface Settings {
  language: string;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  theme: 'light' | 'dark' | 'auto';
}

interface SettingsContextType {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
  toggleSound: () => void;
  toggleVibration: () => void;
  changeLanguage: (language: string) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

interface SettingsProviderProps {
  children: ReactNode;
}

const getInitialLanguage = (): string => {
  // Try to get language from Telegram WebApp
  if (window.Telegram?.WebApp?.initDataUnsafe?.user?.language_code) {
    const tgLang = window.Telegram.WebApp.initDataUnsafe.user.language_code;
    const supportedLanguages = ['en', 'ru', 'fr', 'es', 'pt', 'de'];
    return supportedLanguages.includes(tgLang) ? tgLang : 'en';
  }
  
  // Fallback to browser language
  const browserLang = navigator.language.split('-')[0];
  const supportedLanguages = ['en', 'ru', 'fr', 'es', 'pt', 'de'];
  return supportedLanguages.includes(browserLang) ? browserLang : 'en';
};

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const { i18n } = useTranslation();
  
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('tonemons-settings');
    if (saved) {
      return JSON.parse(saved);
    }
    
    return {
      language: getInitialLanguage(),
      soundEnabled: true,
      vibrationEnabled: true,
      theme: 'auto' as const
    };
  });

  useEffect(() => {
    // Save settings to localStorage
    localStorage.setItem('tonemons-settings', JSON.stringify(settings));
    
    // Update i18n language
    i18n.changeLanguage(settings.language);
  }, [settings, i18n]);

  const updateSettings = (newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const toggleSound = () => {
    setSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
    
    // Haptic feedback for Telegram
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
    }
  };

  const toggleVibration = () => {
    setSettings(prev => ({ ...prev, vibrationEnabled: !prev.vibrationEnabled }));
    
    // Haptic feedback
    if (settings.vibrationEnabled && window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('medium');
    }
  };

  const changeLanguage = (language: string) => {
    setSettings(prev => ({ ...prev, language }));
  };

  // Utility functions for playing sounds and vibrations
  const playSound = (type: 'click' | 'win' | 'spin' | 'error') => {
    if (!settings.soundEnabled) return;
    
    // For Telegram WebApp
    if (window.Telegram?.WebApp?.HapticFeedback) {
      switch (type) {
        case 'click':
          window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
          break;
        case 'win':
          window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
          break;
        case 'error':
          window.Telegram.WebApp.HapticFeedback.notificationOccurred('error');
          break;
        case 'spin':
          window.Telegram.WebApp.HapticFeedback.impactOccurred('heavy');
          break;
      }
    }
  };

  const vibrate = (pattern: number | number[] = 100) => {
    if (!settings.vibrationEnabled) return;
    
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  };

  const value: SettingsContextType = {
    settings,
    updateSettings,
    toggleSound,
    toggleVibration,
    changeLanguage
  };

  // Add utility functions to global context for easy access
  React.useEffect(() => {
    (window as any).playSound = playSound;
    (window as any).vibrate = vibrate;
  }, [settings.soundEnabled, settings.vibrationEnabled]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};
