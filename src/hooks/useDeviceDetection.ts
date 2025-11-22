import { deviceDetection } from '../utils/deviceDetection';

const useDeviceDetection = () => {
  const platform = deviceDetection.getPlatform();
  const isWebApp = deviceDetection.isTelegramWebApp();
  const isMobile = deviceDetection.isMobileDevice();
  const userData = deviceDetection.getUserData();
  const language = deviceDetection.getLanguage();
  const initData = deviceDetection.getInitData();

  return {
    platform,
    isWebApp,
    isMobile,
    isDesktop: deviceDetection.isDesktop(),
    userData,
    language,
    initData,
    isIOS: platform === 'ios',
    isAndroid: platform === 'android',
    isVersionSupported: deviceDetection.isVersionSupported(),
    getDeviceInfo: deviceDetection.getDeviceInfo,
  };
};

export default useDeviceDetection;
