import { describe, expect, it } from "vitest";
import { createRecordingCoreRegistries } from "@/core-actions/testing";
import { frameShortcutKeyboardEvent } from "./frame-shortcut";

const ctrlW = {
  alt: false,
  code: "KeyW",
  control: true,
  key: "w",
  meta: false,
  repeat: false,
  shift: false,
};

function resolve(value: unknown, isMac: boolean) {
  const event = frameShortcutKeyboardEvent(value);
  if (!event) return null;
  const core = createRecordingCoreRegistries();
  core.keybindings.dispatchKeyDown(event, {
    commandCenterOpen: false,
    focusScope: "other",
    isMac,
    usesDesktopBindings: true,
  });
  core.keybindings.dispose();
  return core.ran[0]?.actionId ?? null;
}

describe("frameShortcutKeyboardEvent", () => {
  it("closes the current tab when a child frame forwards Ctrl+W", () => {
    expect(resolve(ctrlW, false)).toBe("paseo/workspace.tab.close-current");
  });

  it("closes the current tab when a child frame forwards Cmd+W on macOS", () => {
    expect(resolve({ ...ctrlW, control: false, meta: true }, true)).toBe(
      "paseo/workspace.tab.close-current",
    );
  });

  it("ignores a payload that is not a shortcut", () => {
    expect(frameShortcutKeyboardEvent(null)).toBeNull();
    expect(frameShortcutKeyboardEvent({ ...ctrlW, control: "yes" })).toBeNull();
    expect(resolve(ctrlW, true)).toBeNull();
  });
});
