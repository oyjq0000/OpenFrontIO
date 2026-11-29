import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HelpModal, shouldRenderHelpVideo } from "../../src/client/HelpModal";
import { Platform } from "../../src/client/Platform";

describe("HelpModal local edition", () => {
  let modal: HelpModal;

  beforeEach(async () => {
    document.body.innerHTML = "";
    modal = document.createElement("help-modal") as HelpModal;
    document.body.appendChild(modal);
    modal.open();
    await modal.updateComplete;
  });

  afterEach(() => {
    modal.remove();
    vi.restoreAllMocks();
  });

  it("does not render the remote tutorial video section in the local fork", () => {
    expect(modal.querySelector("#tutorial-video-iframe")).toBeNull();
    expect(modal.querySelector("#tutorial-video-player")).toBeNull();
  });

  it("renders a readable troubleshooting action and shows desktop hotkeys", () => {
    expect(
      modal.querySelector("#troubleshooting-button")?.textContent?.trim(),
    ).toBeTruthy();
    expect(
      modal.querySelector("#help-hotkeys-content")?.hasAttribute("hidden"),
    ).toBe(false);
  });

  it("shows hotkeys on a touch device only after detecting a keyboard", async () => {
    vi.spyOn(Platform, "isTouch", "get").mockReturnValue(true);
    modal.requestUpdate();
    await modal.updateComplete;

    const heading = modal.querySelector<HTMLElement>("#help-hotkeys-heading");
    const content = modal.querySelector<HTMLElement>("#help-hotkeys-content");
    expect(heading?.hidden).toBe(true);
    expect(content?.hidden).toBe(true);

    const input = document.createElement("input");
    modal.append(input);
    input.dispatchEvent(
      new KeyboardEvent("keydown", { bubbles: true, key: "a", code: "KeyA" }),
    );
    await modal.updateComplete;
    expect(content?.hidden).toBe(true);

    modal.dispatchEvent(
      new KeyboardEvent("keydown", { bubbles: true, key: "a", code: "KeyA" }),
    );
    await modal.updateComplete;
    expect(heading?.hidden).toBe(false);
    expect(content?.hidden).toBe(false);
  });

  it("keeps the non-local video path available for the upstream UI", () => {
    expect(shouldRenderHelpVideo(true)).toBe(false);
    expect(shouldRenderHelpVideo(false)).toBe(true);
  });
});
