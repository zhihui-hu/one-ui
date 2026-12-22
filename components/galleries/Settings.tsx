"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export const initialSound = { volume: 0.75, pitch: 1, echo: 0 };

function useSettings() {
  const [queries, setQueries] = useState<Record<string, string>>({});
  const [single, setSingle] = useState(false);
  const [settings, setSettings] = useState(initialSound);
  const [speed, setSpeed] = useState(1);
  const [intensity, setIntensity] = useState(1);
  const [text, setText] = useState("ONE UI");
  return {
    queries, setQueries, single, setSingle, settings, setSettings,
    speed, setSpeed, intensity, setIntensity, text, setText,
  };
}

const Settings = createContext<ReturnType<typeof useSettings> | null>(null);

export function GallerySettings({ children }: { children: ReactNode }) {
  const value = useSettings();
  return <Settings.Provider value={value}>{children}</Settings.Provider>;
}

export function useGallerySettings() {
  const value = useContext(Settings);
  if (!value) throw new Error("Missing gallery layout");
  return value;
}
