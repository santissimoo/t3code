import * as Electron from "electron";

import type * as DesktopEnvironment from "../app/DesktopEnvironment.ts";

export function createDockIcon(
  environment: DesktopEnvironment.DesktopEnvironment["Service"],
  original: string | undefined,
) {
  const dock = Electron.app.dock;
  if (!dock || environment.platform !== "darwin") return () => undefined;

  let enabled = false;
  let applied: "light" | "dark" | undefined;
  const update = () => {
    const appearance = Electron.nativeTheme.shouldUseDarkColors ? "dark" : "light";
    if (applied === appearance) return;
    const folder = environment.isPackaged ? "prod-resources" : "resources";
    const path = environment.path.join(
      environment.dirname,
      "..",
      folder,
      "dock",
      `${appearance}.png`,
    );
    const image = Electron.nativeImage.createFromPath(path);
    if (image.isEmpty()) return;
    dock.setIcon(image);
    applied = appearance;
  };

  return (next: boolean) => {
    if (enabled === next) return;
    enabled = next;
    if (enabled) {
      Electron.nativeTheme.on("updated", update);
      update();
    } else {
      Electron.nativeTheme.removeListener("updated", update);
      if (!applied) return;
      // Empty restores the bundle or Finder override. Dev runs inside Electron.
      dock.setIcon(original ?? Electron.nativeImage.createEmpty());
      applied = undefined;
    }
  };
}
