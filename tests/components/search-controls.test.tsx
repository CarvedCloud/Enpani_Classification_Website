import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SearchControls } from "@/components/search/search-controls";

describe("SearchControls", () => {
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
