import { render, screen, cleanup } from "@testing-library/react";
import { it, expect } from "vitest";
import { NewJourneys } from "@/components/collections/new-journeys";
import { buildLiveCollections } from "@/lib/collections/live-collections";

it("shows NEW journeys in source order, and hides the section when the markers are removed", () => {
  const rows = [
    { name: "5. Growth (The Journey Within) (NEW)", part: "1. Start" },
    { name: "1. Family", part: "1. Start" },
    { name: "2. Wisdom (New)", part: "1. Start" },
  ];
  const mappedAudios = ["Growth", "Wisdom"].map((name) => ({
    id: name,
    slug: name,
    title: name,
    tags: [],
    sources: [],
    collectionMemberships: [{ collectionName: name, partName: "Start" }],
  }));
  const collections = buildLiveCollections(rows, mappedAudios);
  render(<NewJourneys collections={collections} />);
  expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
    expect.stringContaining("Growth"),
    expect.stringContaining("Wisdom"),
  ]);
  expect(screen.getByText("The Journey Within")).toBeInTheDocument();
  expect(screen.getAllByText("NEW")).toHaveLength(2);
  expect(screen.queryByText(/\(new\)/i)).not.toBeInTheDocument();
  cleanup();
  render(
    <NewJourneys
      collections={buildLiveCollections(
        rows.map((row) => ({
          ...row,
          name: row.name.replace(/\s*\(new\)$/i, ""),
        })),
        mappedAudios,
      )}
    />,
  );
  expect(screen.queryByRole("heading")).not.toBeInTheDocument();
});
