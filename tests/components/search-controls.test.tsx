import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SearchControls } from "@/components/search/search-controls";
import { resolveSearchQuery } from "@/lib/search/catalogue-search";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

describe("SearchControls", () => {
  it("treats inherited object keys in a public query as unknown categories", () => {
    expect(
      resolveSearchQuery(
        { mainCategory: "__proto__", subcategory: "Practice" },
        {
          mainCategories: ["Dharma"],
          subcategories: ["Practice"],
          subcategoriesByMainCategory: { Dharma: ["Practice"] },
        },
      ).subcategory,
    ).toBeUndefined();
  });
  it("updates dependent subcategories and clears an incompatible selection", () => {
    render(
      <SearchControls
        facets={{
          mainCategories: ["Festivals", "Dharma"],
          subcategories: ["Pongal", "Practice"],
          subcategoriesByMainCategory: {
            Festivals: ["Pongal"],
            Dharma: ["Practice"],
          },
        }}
        query={{
          query: "",
          mainCategory: "Festivals",
          subcategory: "Pongal",
          sort: "relevance",
        }}
      />,
    );
    expect(
      screen.queryByRole("option", { name: "Practice" }),
    ).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Main Category"), {
      target: { value: "Dharma" },
    });
    expect(screen.getByLabelText("Subcategory")).toHaveValue("");
    expect(screen.getByRole("option", { name: "Practice" })).toBeVisible();
    expect(
      screen.queryByRole("option", { name: "Pongal" }),
    ).not.toBeInTheDocument();
  });
  it("keeps advanced number ranges without date controls or notices", () => {
    render(
      <SearchControls
        facets={{
          mainCategories: [],
          subcategories: [],
          subcategoriesByMainCategory: {},
        }}
        query={{
          query: "",
          sort: "relevance",
          numberFrom: "50",
          numberTo: "100",
        }}
      />,
    );
    expect(screen.getByLabelText("From EnPani Number")).toHaveValue(50);
    expect(screen.getByLabelText("To EnPani Number")).toHaveValue(100);
    expect(screen.queryByLabelText("Date From")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Date To")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/no reliable publication dates/i),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear Filters" })).toHaveAttribute(
      "href",
      "/search",
    );
  });
  it("renders a GET search form with source-backed filters", () => {
    render(
      <SearchControls
        facets={{
          mainCategories: ["Festivals"],
          subcategories: ["Pongal"],
          subcategoriesByMainCategory: { Festivals: ["Pongal"] },
        }}
        query={{
          query: "dharma",
          mainCategory: "Festivals",
          sort: "relevance",
        }}
      />,
    );

    expect(
      screen.getByRole("searchbox", { name: "Search the catalogue" }),
    ).toHaveValue("dharma");
    expect(screen.getByLabelText("Main Category")).toHaveValue("Festivals");
    expect(screen.getByLabelText("Subcategory")).toBeInTheDocument();
    expect(screen.queryByLabelText("Main Group")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Sub Group")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Search" })).toBeEnabled();
  });
});
