import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteHeader } from "@/components/layout/site-header";

describe("SiteHeader", () => {
  it("provides a labelled mobile menu that can be opened and closed", () => {
    render(<SiteHeader />);

    const menuButton = screen.getByRole("button", { name: "Open navigation" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(menuButton);
    expect(
      screen.getByRole("button", { name: "Close navigation" }),
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("marks not-yet-built navigation as unavailable", () => {
    render(<SiteHeader />);

    expect(
      screen.getAllByRole("button", { name: "New Arrivals is coming soon" })[0],
    ).toBeDisabled();
  });

  it("uses the supplied squirrel mark and centered brand copy", () => {
    render(<SiteHeader />);

    expect(
      document.querySelector('img[src*="enpani-squirrel.png"]'),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Listen • Learn • Reflect • Live Dharma"),
    ).toBeInTheDocument();
  });
});
