import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface IngredientAnalysis {
  name: string;
  impact: "Beneficial" | "Harmful" | "Neutral";
  reason: string;
}

export interface ScanRecord {
  id: string;
  timestamp: string;
  productName: string;
  healthScore: number;
  ingredients: IngredientAnalysis[];
  comment: string;
  allergenWarning: boolean;
  matchedAllergens: string[];
  alternatives: string[];
}

export interface UserPreferences {
  allergens: string[];
  dietType: string;
}

interface AppContextType {
  scanHistory: ScanRecord[];
  preferences: UserPreferences;
  addScan: (scan: ScanRecord) => Promise<void>;
  removeScan: (id: string) => Promise<void>;
  updatePreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
  clearHistory: () => Promise<void>;
}

const HISTORY_KEY = "@nutri_scan_history";
const PREFS_KEY = "@nutri_scan_prefs";

const defaultPreferences: UserPreferences = {
  allergens: [],
  dietType: "none",
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [scanHistory, setScanHistory] = useState<ScanRecord[]>([]);
  const [preferences, setPreferences] =
    useState<UserPreferences>(defaultPreferences);

  useEffect(() => {
    const load = async () => {
      try {
        const [historyJson, prefsJson] = await Promise.all([
          AsyncStorage.getItem(HISTORY_KEY),
          AsyncStorage.getItem(PREFS_KEY),
        ]);
        if (historyJson) setScanHistory(JSON.parse(historyJson));
        if (prefsJson) setPreferences(JSON.parse(prefsJson));
      } catch {
        // ignore
      }
    };
    load();
  }, []);

  const addScan = useCallback(async (scan: ScanRecord) => {
    setScanHistory((prev) => {
      const updated = [scan, ...prev].slice(0, 100);
      AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated)).catch(
        () => {}
      );
      return updated;
    });
  }, []);

  const removeScan = useCallback(async (id: string) => {
    setScanHistory((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated)).catch(
        () => {}
      );
      return updated;
    });
  }, []);

  const updatePreferences = useCallback(
    async (prefs: Partial<UserPreferences>) => {
      setPreferences((prev) => {
        const updated = { ...prev, ...prefs };
        AsyncStorage.setItem(PREFS_KEY, JSON.stringify(updated)).catch(
          () => {}
        );
        return updated;
      });
    },
    []
  );

  const clearHistory = useCallback(async () => {
    setScanHistory([]);
    await AsyncStorage.removeItem(HISTORY_KEY);
  }, []);

  return (
    <AppContext.Provider
      value={{
        scanHistory,
        preferences,
        addScan,
        removeScan,
        updatePreferences,
        clearHistory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
