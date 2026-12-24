import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { fakeApi, settled } from "@/test/fake-api";

import { flowContent } from "./content";
import { VenueLoginPage, VenueSetPasswordPage } from "./index";

let query = "";
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(query),
}));

afterEach(() => vi.unstubAllGlobals());

describe("the venue login pages ask who is logged in only on the log in form", () => {
  it("log in", async () => {
    query = "";
    const calls = fakeApi({});
    render(<VenueLoginPage />);
    expect(await settled(calls)).toEqual(["GET /venue/me"]);
  });

  it("someone still logged in skips the form", async () => {
    query = "";
    const calls = fakeApi({ "/venue/me": { email: "owner@test.example" } });
    render(<VenueLoginPage />);
    await settled(calls);
    expect(screen.getByText(flowContent.done.loginStamp)).toBeTruthy();
  });

  it("apply asks for nothing, until they switch to log in", async () => {
    query = "view=apply";
    const calls = fakeApi({});
    render(<VenueLoginPage />);
    expect(await settled(calls)).toEqual([]);
    const { cta } = flowContent.swap.apply;
    await userEvent.click(screen.getByRole("button", { name: cta }));
    expect(await settled(calls)).toEqual(["GET /venue/me"]);
  });

  it("forgot password and set password ask for nothing", async () => {
    query = "view=forgot";
    const calls = fakeApi({});
    render(<VenueLoginPage />);
    render(<VenueSetPasswordPage />);
    expect(await settled(calls)).toEqual([]);
  });
});
