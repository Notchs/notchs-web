import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(cleanup);

// jsdom has no <dialog> behaviour yet: just enough of it for the tests.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute("open");
  };
}

// Nor popovers.
HTMLElement.prototype.showPopover ??= function showPopover() {};

// Nor does it measure anything, so charts keep their first width.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Next.js compiles these two; outside its build they need a stand-in.
vi.mock("next/font/google", () => ({
  JetBrains_Mono: () => ({ variable: "", className: "" }),
}));
vi.mock("next/image", () => ({ default: () => null }));
