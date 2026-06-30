'use client';

import { useEffect } from 'react';

export default function SWRegister() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      const handleLoad = () => {
        navigator.serviceWorker.register('/sw.js').then(
          (registration) => {
            console.log('BroFit Service Worker registered with scope:', registration.scope);
          },
          (error) => {
            console.warn('BroFit Service Worker registration failed:', error);
          }
        );
      };

      // Register after page loads to avoid blocking main bundle thread
      if (document.readyState === 'complete') {
        handleLoad();
      } else {
        window.addEventListener('load', handleLoad);
        return () => window.removeEventListener('load', handleLoad);
      }
    }
  }, []);

  return null;
}
