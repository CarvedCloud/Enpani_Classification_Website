import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReadingContent } from "@/components/reading/reading-content";

describe("ReadingContent", () => {
  it("renders only available source sections as safe text and a listening link", () => {
    const content = "தமிழ்\n\n<script>alert(1)</script>";
    render(
      <ReadingContent
        audio={{
          id: "one",
          slug: "original-slug",
          title: "Wisdom",
          audioNumber: "37",
          tags: [],
          sources: [],
          tamilTranscription: content,
        }}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Tamil Transcription" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "English Summary" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "English Transcription" }),
    ).not.toBeInTheDocument();
    expect(document.querySelector(".reading-text")?.textContent).toBe(content);
    expect(document.querySelector("script")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Listen to Original EnPani" }),
    ).toHaveAttribute("href", "/audio/original-slug");
  });
});
