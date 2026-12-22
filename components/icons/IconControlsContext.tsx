"use client";

import * as React from "react";

export type IconCopyFormat = "jsx" | "import" | "name";

export type IconControlsContextValue = {
  iconSize: number;
  setIconSize: (size: number) => void;
  strokeWidth: number;
  setStrokeWidth: (width: number) => void;
  copyFormat: IconCopyFormat;
  setCopyFormat: (format: IconCopyFormat) => void;
  reset: () => void;
};

const DEFAULT_SIZE = 20;
const DEFAULT_STROKE = 2;
const DEFAULT_FORMAT: IconCopyFormat = "jsx";

const IconControlsContext =
  React.createContext<IconControlsContextValue | null>(null);

export function IconControlsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [iconSize, setIconSize] = React.useState(DEFAULT_SIZE);
  const [strokeWidth, setStrokeWidth] = React.useState(DEFAULT_STROKE);
  const [copyFormat, setCopyFormat] =
    React.useState<IconCopyFormat>(DEFAULT_FORMAT);

  const reset = React.useCallback(() => {
    setIconSize(DEFAULT_SIZE);
    setStrokeWidth(DEFAULT_STROKE);
    setCopyFormat(DEFAULT_FORMAT);
  }, []);

  const value = React.useMemo<IconControlsContextValue>(
    () => ({
      iconSize,
      setIconSize,
      strokeWidth,
      setStrokeWidth,
      copyFormat,
      setCopyFormat,
      reset,
    }),
    [iconSize, strokeWidth, copyFormat, reset],
  );

  return (
    <IconControlsContext.Provider value={value}>
      {children}
    </IconControlsContext.Provider>
  );
}

export function useIconControls(): IconControlsContextValue {
  const ctx = React.useContext(IconControlsContext);
  if (!ctx) {
    return {
      iconSize: DEFAULT_SIZE,
      setIconSize: () => {},
      strokeWidth: DEFAULT_STROKE,
      setStrokeWidth: () => {},
      copyFormat: DEFAULT_FORMAT,
      setCopyFormat: () => {},
      reset: () => {},
    };
  }
  return ctx;
}
