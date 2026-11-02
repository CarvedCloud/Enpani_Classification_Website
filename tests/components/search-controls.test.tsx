import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SearchControls } from "@/components/search/search-controls";

describe("SearchControls", () => {
  it("keeps advanced ranges in the GET form and explains unavailable dates", () => {
    render(
      <SearchControls
        facets={{ mainCategories: [], subcategories: [] }}
        query={{
          query: "",
          sort: "relevance",
          numberFrom: "50",
          numberTo: "100",
        }}
        datesAvailable={false}
      />,
    );
    expect(screen.getByLabelText("From EnPani Number")).toHaveValue(50);
    expect(screen.getByLabelText("To EnPani Number")).toHaveValue(100);
    expect(screen.getByLabelText("Date From")).toBeDisabled();
    expect(screen.getByLabelText("Date To")).toBeDisabled();
    expect(
      screen.getByText(/no reliable publication dates/i),
    ).toBeInTheDocument();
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
