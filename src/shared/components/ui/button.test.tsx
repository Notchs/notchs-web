import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DashLinkProvider } from "@/shared/components/dashboard/link";

import { Button, ButtonLink } from "./button";

describe("Button", () => {
  it("doesn't send a form unless it is asked to", async () => {
    const submit = vi.fn((event: { preventDefault: () => void }) =>
      event.preventDefault(),
    );
    render(
      <form onSubmit={submit}>
        <Button>Cancel</Button>
        <Button type="submit">Save</Button>
      </form>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(submit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it("does nothing while disabled", async () => {
    const click = vi.fn();
    render(
      <Button disabled onClick={click}>
        Save
      </Button>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(click).not.toHaveBeenCalled();
  });

  it("lets a page change the size and width", () => {
    render(
      <Button size="sm" full className="h-auto">
        Save
      </Button>,
    );

    const classes = screen.getByRole("button").className.split(" ");
    expect(classes).toContain("h-auto");
    expect(classes).toContain("w-full");
    expect(classes).not.toContain("h-control-sm");
  });

  it("lets a long label wrap on phones when it is large", () => {
    render(<Button size="lg">Apply as a Founding Venue</Button>);

    const classes = screen.getByRole("button").className.split(" ");
    expect(classes).toContain("max-sm:whitespace-normal");
    expect(classes).toContain("max-sm:shrink");
    expect(classes).toContain("max-w-full");
  });
});

describe("ButtonLink", () => {
  it("passes link attributes on, for links to other sites", () => {
    render(
      <ButtonLink
        href="https://wa.me/1"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open WhatsApp
      </ButtonLink>,
    );

    const link = screen.getByRole("link", { name: "Open WhatsApp" });
    expect(link.getAttribute("href")).toBe("https://wa.me/1");
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("asks a dashboard's guard before leaving the page", async () => {
    const guard = vi.fn(() => true);
    render(
      <DashLinkProvider guard={guard}>
        <ButtonLink href="/venue/rewards">Rewards</ButtonLink>
      </DashLinkProvider>,
    );

    await userEvent.click(screen.getByRole("link", { name: "Rewards" }));
    expect(guard).toHaveBeenCalledWith("/venue/rewards");
  });
});
