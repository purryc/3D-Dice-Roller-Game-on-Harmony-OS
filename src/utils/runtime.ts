export type ContainerMode = 'browser' | 'harmony-shell';

declare global {
  interface Window {
    __BORINGGAME_RUNTIME__?: {
      containerMode: ContainerMode;
      nativeShakeAvailable: boolean;
    };
    __BORINGGAME_BRIDGE__?: {
      roll: () => void;
    };
  }
}

export function detectContainerMode(): ContainerMode {
  if (typeof window === 'undefined') {
    return 'browser';
  }

  const params = new URLSearchParams(window.location.search);
  const container = params.get('container');
  const hash = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(hash);
  const hashContainer = hashParams.get('container');

  if (container === 'harmony') {
    return 'harmony-shell';
  }

  if (hashContainer === 'harmony') {
    return 'harmony-shell';
  }

  if (window.__BORINGGAME_RUNTIME__?.containerMode === 'harmony-shell') {
    return 'harmony-shell';
  }

  if (navigator.userAgent.includes('BoringGameHarmony')) {
    return 'harmony-shell';
  }

  return 'browser';
}

export function updateRuntimeState(
  containerMode: ContainerMode,
  nativeShakeAvailable: boolean,
) {
  window.__BORINGGAME_RUNTIME__ = {
    containerMode,
    nativeShakeAvailable,
  };
}
