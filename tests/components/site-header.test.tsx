import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "@/components/layout/site-header";
import type { NavigationItem } from "@/lib/navigation/library-navigation";

const items: NavigationItem[] = [
  { id: "home", label: "Home", href: "/" },
  {
    id: "categories",
    label: "Categories",
    href: "/categories",
    children: [
      {
        id: "bhagawan",
        label: "Bhagawan",
        href: "/categories/bhagawan-example",
        children: [
          {
            id: "bhakti",
            label: "Bhakti",
            href: "/categories/bhagawan-example?subcategory=bhakti-example",
          },
        ],
      },
    ],
  },
  {
    id: "collections",
    label: "Collections",
    href: "/collections",
    children: [
      {
        id: "journey",
        label: "Journey",
        href: "/collections/journey",
        isNew: true,
        children: [
          { id: "p", label: "1. Part", href: "/collections/journey#part-p" },
        ],
      },
    ],
  },
  {
    id: "new-arrivals",
    label: "New Arrivals",
    href: "/new-arrivals",
    children: [],
  },
  { id: "about", label: "About", href: "/about" },
];
beforeAll(() => {
  window.matchMedia = vi
    .fn()
    .mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
});
describe("responsive library navigation", () => {
  it("retains branding and makes category submenus accessible by click and keyboard", () => {
    render(<SiteHeader items={items} />);
    expect(
      document.querySelector('img[src*="enpani-squirrel.png"]'),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Listen • Learn • Reflect • Live Dharma"),
    ).toBeInTheDocument();
    const trigger = screen.getByRole("button", { name: /^Categories/ });
    fireEvent.click(trigger);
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
    fireEvent.pointerLeave(trigger.closest(".category-menu")!, {
      pointerType: "touch",
    });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
  it("supports nested drawer levels, back, navigation close, and body scroll restoration", () => {
    render(<SiteHeader items={items} />);
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    const drawer = screen.getByRole("dialog");
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.click(within(drawer).getByRole("button", { name: /Categories/ }));
    fireEvent.click(within(drawer).getByRole("button", { name: /Bhagawan/ }));
    expect(
      within(drawer).getByRole("link", { name: /View All Bhagawan/ }),
    ).toBeInTheDocument();
    fireEvent.click(
      within(drawer).getByRole("button", { name: /Back to previous/ }),
    );
    fireEvent.click(within(drawer).getByRole("button", { name: /Bhagawan/ }));
    within(drawer)
      .getByRole("link", { name: "Bhakti" })
      .addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(within(drawer).getByRole("link", { name: "Bhakti" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
  });
  it("keeps journey NEW badges and direct part links, and closes on Escape or outside click", () => {
    render(<SiteHeader items={items} />);
    fireEvent.click(screen.getByRole("button", { name: /^Collections/ }));
    expect(screen.getByRole("link", { name: "1. Part" })).toHaveAttribute(
      "href",
      "/collections/journey#part-p",
    );
    expect(screen.getByText("NEW")).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(
      screen.queryByLabelText("Browse collections"),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    fireEvent.click(document.querySelector(".drawer-overlay")!);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
