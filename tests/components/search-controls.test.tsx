import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SearchControls } from "@/components/search/search-controls";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

describe("SearchControls", () => {
  it("keeps advanced number ranges without date controls or notices", () => {
    render(
      <SearchControls
        facets={{ mainCategories: [], subcategories: [] }}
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
