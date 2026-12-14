"use client";

import {useEffect, useSyncExternalStore} from "react";
import {MonitorIcon, MoonIcon, SunIcon} from "lucide-react";
import {ToggleGroup, ToggleGroupItem} from "@/components/ui/toggle-group";
import {THEME_KEY} from "@/lib/theme";

type Theme = "light" | "dark" | "system";

const CHANGED = "theme-changed";

const options = [
  {value: "light", label: "Light theme", Icon: SunIcon},
  {value: "dark", label: "Dark theme", Icon: MoonIcon},
  {value: "system", label: "Automatic theme, same as your device", Icon: MonitorIcon},
] as const;

const darkDevice = () => matchMedia("(prefers-color-scheme: dark)");

function readTheme(): Theme {
  const stored = localStorage.getItem(THEME_KEY);
  return stored === "light" || stored === "dark" ? stored : "system";
}

function applyTheme() {
  const theme = readTheme();
  document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && darkDevice().matches));
}

function subscribe(onChange: () => void) {
  const device = darkDevice();
  device.addEventListener("change", applyTheme);
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    device.removeEventListener("change", applyTheme);
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

export function ThemeToggle() {
  const theme = useSyncExternalStore<Theme>(subscribe, readTheme, () => "system");

  useEffect(applyTheme, [theme]);

  return (
    <ToggleGroup
      aria-label="Theme"
      variant="outline"
      size="sm"
      spacing={0}
      value={[theme]}
      onValueChange={([next]) => {
        // A click on the active button gives no value: keep the theme
        if (!next) return;
        localStorage.setItem(THEME_KEY, next);
        window.dispatchEvent(new Event(CHANGED));
      }}
    >
      {options.map(({value, label, Icon}) => (
        <ToggleGroupItem
          key={value}
          value={value}
          aria-label={label}
          title={label}
          className="text-muted-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground"
        >
          <Icon/>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
