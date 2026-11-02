import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteHeader } from "@/components/layout/site-header";
import type { TaxonomyCategory } from "@/lib/taxonomy/primary-taxonomy";

const categories: TaxonomyCategory[] = [
  {
    name: "Bhagawan",
    slug: "bhagawan-example",
    audioCount: 2,
    subcategories: [{ name: "Bhakti", slug: "bhakti-example", audioCount: 1 }],
  },
];

describe("SiteHeader", () => {
  it("keeps a category menu open during touch pointer movement", () => {
    render(<SiteHeader categories={categories} />);
    fireEvent.click(screen.getByRole("button", { name: /Categories/ }));
    const trigger = screen.getByRole("button", { name: /Categories/ });
    fireEvent.pointerLeave(trigger.closest(".category-menu")!, {
      pointerType: "touch",
    });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("lets touch and keyboard visitors reveal subcategories without navigating", () => {
    render(<SiteHeader categories={categories} />);
    fireEvent.click(screen.getByRole("button", { name: /Categories/ }));
    fireEvent.click(
      screen.getByRole("button", { name: "Show subcategories for Bhagawan" }),
    );
    expect(
      within(screen.getByLabelText("Browse categories")).getByRole("link", {
        name: "Bhakti",
      }),
    ).toHaveAttribute(
      "href",
      "/categories/bhagawan-example?subcategory=bhakti-example",
    );
    fireEvent.keyDown(screen.getByRole("button", { name: /Categories/ }), {
      key: "Escape",
    });
    expect(screen.getByRole("button", { name: /Categories/ })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });
  it("provides a labelled mobile menu that can be opened and closed", () => {
    render(<SiteHeader />);

    const menuButton = screen.getByRole("button", { name: "Open navigation" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(menuButton);
    expect(
      screen.getByRole("button", { name: "Close navigation" }),
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("links to New Arrivals and About while preserving unavailable navigation", () => {
    render(<SiteHeader />);

    expect(
      screen.getAllByRole("link", { name: "New Arrivals" })[0],
    ).toHaveAttribute("href", "/new-arrivals");
    expect(screen.getAllByRole("link", { name: "About" })[0]).toHaveAttribute(
      "href",
      "/about",
    );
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

  it("opens live categories and shows the pointed category's subcategories", () => {
    render(<SiteHeader categories={categories} />);

    fireEvent.click(screen.getByRole("button", { name: /Categories/ }));
    expect(screen.getByText("Main Categories")).toBeInTheDocument();
    const mainCategoryLink = screen.getAllByRole("link", {
      name: "Bhagawan",
    })[0]!;
    expect(mainCategoryLink).toHaveAttribute(
      "href",
      "/categories/bhagawan-example",
    );

    fireEvent.pointerEnter(mainCategoryLink);
    expect(
      within(screen.getByLabelText("Browse categories")).getByRole("link", {
        name: "Bhakti",
      }),
    ).toHaveAttribute(
      "href",
      "/categories/bhagawan-example?subcategory=bhakti-example",
    );
  });
});
