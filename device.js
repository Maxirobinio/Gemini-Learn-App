/**
 * device.js — Device, pointer/touch, and orientation detection controller.
 * Adapts layout ergonomics for iPad/tablets, smartphones, and desktop.
 */

import { store } from './state.js';

function detectDeviceType(width, hasCoarsePointer, isTouchCapable) {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const isIPadUA = /iPad/i.test(ua);
  // iPadOS 13+ reports MacIntel with touch points.
  const isIPadDesktopMode =
    typeof navigator !== 'undefined' &&
    navigator.platform === 'MacIntel' &&
    navigator.maxTouchPoints > 1;

  if (isIPadUA || isIPadDesktopMode) {
    return width <= 600 ? 'phone' : 'tablet';
  }

  if (width <= 680 && (hasCoarsePointer || isTouchCapable)) {
    return 'phone';
  }

  if (width <= 1180 && (hasCoarsePointer || isTouchCapable)) {
    return 'tablet';
  }

  return 'desktop';
}

function detectOrientation(width, height) {
  return height >= width ? 'portrait' : 'landscape';
}

export function initDeviceController() {
  const root = document.documentElement;
  const indicator = document.getElementById('device-indicator');

  const applyDetection = () => {
    const width = window.innerWidth || document.documentElement.clientWidth || 1024;
    const height = window.innerHeight || document.documentElement.clientHeight || 768;
    const hasCoarsePointer =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)').matches
        : false;
    const isTouchCapable =
      typeof navigator !== 'undefined' ? navigator.maxTouchPoints > 0 : false;

    const deviceType = detectDeviceType(width, hasCoarsePointer, isTouchCapable);
    const orientation = detectOrientation(width, height);

    root.setAttribute('data-device', deviceType);
    root.setAttribute('data-orientation', orientation);

    if (indicator) {
      const labelMap = {
        phone: `Smartphone · ${orientation === 'portrait' ? 'Hoch' : 'Quer'}`,
        tablet: `iPad/Tablet · ${orientation === 'portrait' ? 'Hoch' : 'Quer'}`,
        desktop: 'Desktop'
      };
      indicator.textContent = labelMap[deviceType] || 'Desktop';
    }

    store.update((draft) => {
      draft.ui.deviceType = deviceType;
      draft.ui.orientation = orientation;
      if (deviceType === 'phone' && draft.ui.sidebarState === 'expanded') {
        draft.ui.sidebarState = 'collapsed';
      }
    }, 'device:change');
  };

  applyDetection();

  let resizeTimer = null;
  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(applyDetection, 100);
  };

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', applyDetection, { passive: true });

  return () => {
    window.clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('orientationchange', applyDetection);
  };
}
