import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

const useBrowserLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : () => {};

export const getViewportSize = () => {
  if (window.visualViewport) {
    return [window.visualViewport.width, window.visualViewport.height];
  }
  return [window.innerWidth, window.innerHeight];
};

const useWindowSize = () => {
  const [viewportSize, setViewportSize] = useState([0, 0]);

  const updateViewportSize = useCallback(() => {
    const viewportSize = getViewportSize();
    setViewportSize((oldViewportSize) => {
      if (oldViewportSize && oldViewportSize[0] === viewportSize[0] && oldViewportSize[1] === viewportSize[1]) {
        return oldViewportSize;
      }
      return viewportSize;
    });
  }, []);

  useBrowserLayoutEffect(updateViewportSize, [updateViewportSize]);

  useEffect(() => {
    const effectTwice = () => {
      updateViewportSize();
      setTimeout(updateViewportSize, 500);
      setTimeout(updateViewportSize, 1000);
    };

    window.addEventListener('resize', effectTwice);
    window.addEventListener('orientationchange', effectTwice);
    window.visualViewport?.addEventListener('resize', effectTwice);

    return () => {
      window.removeEventListener('resize', effectTwice);
      window.removeEventListener('orientationchange', effectTwice);
      window.visualViewport?.removeEventListener('resize', effectTwice);
    };
  }, []);

  useEffect(() => {
    const html = window.document.documentElement;
    const height = Math.round(viewportSize[1]);
    const width = Math.round(viewportSize[0]);

    html.style.setProperty('--window-height', `${height}px`);
    html.style.setProperty('--window-width', `${width}px`);
  }, [viewportSize]);
};

export default useWindowSize;
