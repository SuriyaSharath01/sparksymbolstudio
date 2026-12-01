import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { logPBSEvent } from '../utils/pbsLogger';

export type SensoryLevel = 'calm' | 'anxious' | 'overwhelmed' | null;

interface CalmStateContextValue {
  sensoryLevel: SensoryLevel;
  lowArousal: boolean;
  activeProfileId: string;
  stopTapTimestamps: number[];
  setSensoryLevel: (level: SensoryLevel) => void;
  setLowArousal: (enabled: boolean) => void;
  setActiveProfileId: (id: string) => void;
  recordStopTap: () => boolean;
  resetStopTaps: () => void;
}

const CalmStateContext = createContext<CalmStateContextValue | undefined>(undefined);
const STOP_WINDOW_MS = 10 * 60 * 1000;
const STOP_THRESHOLD = 3;

export const CalmStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sensoryLevel, setSensoryLevelState] = useState<SensoryLevel>(null);
  const [lowArousal, setLowArousal] = useState<boolean>(false);
  const [activeProfileId, setActiveProfileId] = useState<string>('default');
  const [stopTapTimestamps, setStopTapTimestamps] = useState<number[]>([]);
  const stopTapsRef = useRef<number[]>([]);

  const setSensoryLevel = useCallback((level: SensoryLevel) => {
    setSensoryLevelState((prevLevel) => {
      if ((prevLevel === 'overwhelmed' || prevLevel === 'anxious') && level === 'calm') {
        logPBSEvent('settled', activeProfileId);
      }
      if (level === 'overwhelmed') {
        setLowArousal(true);
        logPBSEvent('overwhelmed', activeProfileId);
      } else if (level === 'anxious') {
        logPBSEvent('anxious', activeProfileId);
      }
      return level;
    });
  }, [activeProfileId]);

  const recordStopTap = useCallback((): boolean => {
    const now = Date.now();
    const recent = [...stopTapsRef.current.filter((ts) => now - ts <= STOP_WINDOW_MS), now];
    stopTapsRef.current = recent;
    setStopTapTimestamps(recent);

    if (recent.length >= STOP_THRESHOLD) {
      setLowArousal(true);
      logPBSEvent('stop_tap_repeated', activeProfileId);
      return true;
    }
    return false;
  }, [activeProfileId]);

  const resetStopTaps = useCallback(() => {
    stopTapsRef.current = [];
    setStopTapTimestamps([]);
  }, []);

  return (
    <CalmStateContext.Provider value={{
      sensoryLevel, lowArousal, activeProfileId, stopTapTimestamps,
      setSensoryLevel, setLowArousal, setActiveProfileId, recordStopTap, resetStopTaps,
    }}>
      {children}
    </CalmStateContext.Provider>
  );
};

export const useCalmState = (): CalmStateContextValue => {
  const ctx = useContext(CalmStateContext);
  if (!ctx) throw new Error('useCalmState must be used within a CalmStateProvider');
  return ctx;
};
