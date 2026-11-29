import { useState } from "react";
import CanvasMatrixTrail from "./components/CanvasMatrixTrail";
import SettingControl from "./components/SettingControl";

export default function App() {
  const [settings, setSettings] = useState({
    fontSize: 20,
    radius: 80,
    fade: 550,
    baseOpacity: 0.08,
    highlightOpacity: 1,
    baseColor: "#6b7280",
    highlightColor: "#4287f5",
    hiddenCharacters: true,
  });
  return (
    <div className="h-screen w-full bg-neutral-950">
      <div className="mb-2 fixed bottom-0 left-1/2 -translate-1/2  text-center lg:text-start text-xs font-semibold text-neutral-700">
        <span>Created By Harsh Uleedri </span>
        <span>Inspired By Acternity</span>
      </div>
      <CanvasMatrixTrail
        highlightColorValue={settings.highlightColor}
        fade={settings.fade}
        radiusValue={settings.radius}
      />
      <div className="w-full  lg:max-w-lg rounded-2xl border border-neutral-800 fixed bottom-10 left-1/2 -translate-x-1/2 bg-black py-2 px-2 lg:px-4">
        <h2 className="mb-2 text-center lg:text-start text-xs font-semibold text-white">
          Matrix Trail
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {/* Font Size */}
          <SettingControl label="Color">
            <div className=" flex items-center gap-4">
              <input
                type="color"
                value={settings.highlightColor}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    highlightColor: e.target.value,
                  })
                }
                className="h-4 w-4  cursor-pointer rounded-xl"
              />

              <span className="text-xs text-neutral-400">
                {settings.highlightColor}
              </span>
            </div>
          </SettingControl>

          {/* Radius */}
          <SettingControl label="Radius">
            <div className=" flex gap-4">
              <input
                type="range"
                min="20"
                max="200"
                value={settings.radius}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    radius: Number(e.target.value),
                  })
                }
                className="w-4/5"
              />

              <span className=" text-xs text-neutral-400">
                {settings.radius}
              </span>
            </div>
          </SettingControl>

          {/* Fade */}
          <SettingControl label="Fade">
            <div className=" flex gap-4">
              <input
                type="range"
                min="100"
                max="3000"
                value={settings.fade}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    fade: Number(e.target.value),
                  })
                }
                className="w-4/5"
              />

              <span className=" text-xs text-neutral-400">{settings.fade}</span>
            </div>
          </SettingControl>
        </div>
      </div>
    </div>
  );
}
