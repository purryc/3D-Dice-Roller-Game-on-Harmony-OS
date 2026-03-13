import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { DiceScene } from './components/DiceScene';
import { Smartphone, RotateCcw } from 'lucide-react';
import { initAudio } from './utils/audio';
import { detectContainerMode, updateRuntimeState } from './utils/runtime';

type RollTriggerSource = 'button' | 'web-motion' | 'native-motion';

export default function App() {
  const containerMode = useMemo(() => detectContainerMode(), []);
  const nativeShell = containerMode === 'harmony-shell';
  const [diceCount, setDiceCount] = useState(2);
  const [isRolling, setIsRolling] = useState(false);
  const [results, setResults] = useState<Record<number, number>>({});
  const [imuEnabled, setImuEnabled] = useState(nativeShell);
  const [showImuPrompt, setShowImuPrompt] = useState(false);
  const [nativeShakeAvailable, setNativeShakeAvailable] = useState(nativeShell);

  const lastShakeTime = useRef(0);

  const triggerRoll = useEffectEvent((source: RollTriggerSource) => {
    if (isRolling) return;

    initAudio();
    setIsRolling(true);
    setResults({});

    if (source !== 'button') {
      lastShakeTime.current = Date.now();
    }

    // Reset rolling state after a short delay so physics can apply impulse
    setTimeout(() => {
      setIsRolling(false);
    }, 100);
  });

  const handleRollClick = () => {
    triggerRoll('button');
  };

  const handleRest = useEffectEvent((id: number, face: number) => {
    setResults(prev => ({ ...prev, [id]: face }));
  });

  useEffect(() => {
    updateRuntimeState(containerMode, nativeShakeAvailable);
  }, [containerMode, nativeShakeAvailable]);

  useEffect(() => {
    window.__BORINGGAME_BRIDGE__ = {
      roll: () => triggerRoll('native-motion'),
    };

    return () => {
      delete window.__BORINGGAME_BRIDGE__;
    };
  }, [triggerRoll]);

  useEffect(() => {
    const handleNativeReady = () => {
      setNativeShakeAvailable(true);
      setImuEnabled(true);
      setShowImuPrompt(false);
      updateRuntimeState('harmony-shell', true);
    };

    const handleNativeShake = () => {
      triggerRoll('native-motion');
    };

    window.addEventListener('boringgame:native-ready', handleNativeReady);
    window.addEventListener('boringgame:shake', handleNativeShake);

    return () => {
      window.removeEventListener('boringgame:native-ready', handleNativeReady);
      window.removeEventListener('boringgame:shake', handleNativeShake);
    };
  }, [containerMode, triggerRoll]);

  useEffect(() => {
    if (nativeShell) {
      setImuEnabled(true);
      setShowImuPrompt(false);
      return;
    }

    const handleMotion = (event: DeviceMotionEvent) => {
      if (!imuEnabled) return;

      const acc = event.accelerationIncludingGravity;
      if (!acc) return;

      const magnitude = Math.sqrt(
        (acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2
      );

      const now = Date.now();
      if (magnitude > 18 && now - lastShakeTime.current > 1000) {
        lastShakeTime.current = now;
        triggerRoll('web-motion');
      }
    };

    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [imuEnabled, nativeShell, triggerRoll]);

  useEffect(() => {
    if (nativeShell) {
      setImuEnabled(true);
      setShowImuPrompt(false);
      return;
    }

    // Check if we need to request IMU permission (iOS 13+)
    if (typeof (DeviceMotionEvent as any)?.requestPermission === 'function') {
      setShowImuPrompt(true);
    } else {
      setImuEnabled(true);
    }
  }, [nativeShell]);

  const requestImuPermission = async () => {
    try {
      const permissionState = await (DeviceMotionEvent as any).requestPermission();
      if (permissionState === 'granted') {
        setImuEnabled(true);
        setShowImuPrompt(false);
        initAudio();
      } else {
        alert('需要设备运动权限才能使用摇一摇功能');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const totalScore = Object.keys(results).length === diceCount 
    ? Object.values(results).reduce((a, b) => a + b, 0) 
    : null;

  return (
    <div className="relative w-full h-screen bg-zinc-900 overflow-hidden font-sans">
      <div className="absolute inset-0 z-0">
        <DiceScene diceCount={diceCount} isRolling={isRolling} onRest={handleRest} />
      </div>
      
      {totalScore !== null && !isRolling && (
        <div className="absolute top-12 left-0 right-0 flex justify-center pointer-events-none z-20">
          <div className="bg-black/60 backdrop-blur-md px-10 py-4 rounded-3xl border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)] animate-in fade-in slide-in-from-top-8 duration-500 flex items-center gap-6">
            <span className="text-zinc-400 font-bold tracking-[0.2em] text-xl">总点数</span>
            <span className="text-6xl font-black text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.6)]">
              {totalScore}
            </span>
          </div>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 p-6 z-10 pointer-events-none flex flex-col items-center gap-4">
        <div className="pointer-events-auto flex items-center gap-4 bg-black/50 backdrop-blur-md p-4 rounded-3xl border border-white/10 shadow-2xl">
          <div className="flex flex-col items-center gap-2 px-4 border-r border-white/10">
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">骰子数量</span>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5, 6].map(num => (
                <button
                  key={num}
                  onClick={() => {
                    setDiceCount(num);
                    setResults({});
                  }}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    diceCount === num 
                      ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.5)]' 
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>
          
          <button
            onClick={handleRollClick}
            disabled={isRolling}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(16,185,129,0.3)]"
          >
            <RotateCcw className={`w-6 h-6 ${isRolling ? 'animate-spin' : ''}`} />
            {isRolling ? '摇晃中...' : '摇骰子'}
          </button>
        </div>

        {showImuPrompt && !imuEnabled && (
          <button
            onClick={requestImuPermission}
            className="pointer-events-auto flex items-center gap-2 text-sm text-zinc-400 hover:text-white bg-black/40 px-4 py-2 rounded-full backdrop-blur-sm transition-colors"
          >
            <Smartphone className="w-4 h-4" />
            开启摇一摇功能
          </button>
        )}
        
        {imuEnabled && (
          <div className="flex items-center gap-2 text-xs text-zinc-500 bg-black/30 px-3 py-1.5 rounded-full backdrop-blur-sm">
            <Smartphone className="w-3 h-3" />
            {nativeShakeAvailable ? '鸿蒙平板摇一摇已就绪' : '支持摇一摇'}
          </div>
        )}
      </div>
    </div>
  );
}
