import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const KEY = "notchs-admin-theme";

/** A freshly loaded page: the module's memory starts empty. */
async function openPage() {
  vi.resetModules();
  const { AdminThemeMarker, AdminThemeSwitch } = await import("./admin-theme");
  render(
    <>
      <AdminThemeMarker />
      <AdminThemeSwitch />
    </>,
  );
}
const marked = () =>
  document
    .querySelector("[data-admin-theme]")
    ?.getAttribute("data-admin-theme") ?? null;
const pressed = () =>
  screen
    .getAllByRole("button")
    .filter((button) => button.getAttribute("aria-pressed") === "true")
    .map((button) => button.textContent);
const choose = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));

beforeEach(() => window.localStorage.clear());

describe("admin theme", () => {
  it("follows the device until someone chooses", async () => {
    await openPage();
    expect(marked()).toBeNull();
    expect(pressed()).toEqual(["Device"]);
  });

  it("applies a choice, remembers it, and can go back to the device", async () => {
    await openPage();
    await choose("Dark");
    expect(marked()).toBe("dark");
    expect(pressed()).toEqual(["Dark"]);
    expect(window.localStorage.getItem(KEY)).toBe("dark");
    await choose("Device");
    expect(marked()).toBeNull();
  });

  it("uses the remembered choice", async () => {
    window.localStorage.setItem(KEY, "light");
    await openPage();
    expect(marked()).toBe("light");
  });

  it("ignores a stored value it doesn't know", async () => {
    window.localStorage.setItem(KEY, "purple");
    await openPage();
    expect(marked()).toBeNull();
  });

  it("follows a change made in another tab", async () => {
    await openPage();
    await choose("Light");
    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", { key: KEY, newValue: "dark" }),
      );
    });
    expect(marked()).toBe("dark");
  });

  it("still works when the browser blocks storage", async () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    await openPage();
    await choose("Dark");
    expect(marked()).toBe("dark");
  });
});
