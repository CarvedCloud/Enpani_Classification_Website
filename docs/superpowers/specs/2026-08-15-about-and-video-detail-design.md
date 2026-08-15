# About page and video-detail refinement design

## Scope

This change adds a public About route, makes the existing About navigation item
functional, removes the duplicate divider before embedded videos, and slightly
reduces only record-detail title sizing.

## About route

- Add server-rendered `/about` with metadata headed `About EnPani`.
- Render the supplied About copy verbatim, preserving punctuation, capitalisation,
  and the spelling `Practise`.
- Use the existing warm ivory, maroon, and gold editorial system: a small gold
  eyebrow, serif page title, readable prose paragraphs, and a restrained closing
  line. No factual text, imagery, or statistics beyond the supplied copy will be
  added.
- Replace the disabled About item with a normal `/about` link in desktop and
  mobile navigation. Its active state follows the existing navigation pattern.

## Video detail layout

- Keep the bottom divider of the source-backed audio facts as the single visual
  separator between record metadata and video content.
- The `YouTubeEmbeds` section will keep its semantic section and heading but
  remove its own inherited top divider and top padding. It will retain a modest
  margin for readable separation.
- A YouTube-only record will not render an empty native-audio action region;
  existing source-action behavior already enforces this and will remain covered.

## Record title scale

- Apply a detail-page-specific title scale to `.audio-detail-copy .catalogue-title`.
- The scale will be slightly smaller than the shared catalogue-title treatment on
  both desktop and mobile, without changing Search, Categories, Collections, New
  Arrivals, or system-page headings.

## Testing and documentation

- Add component coverage for the live About navigation route.
- Add browser coverage for the About page and video detail's single-divider
  treatment.
- Preserve existing audio-detail and accessibility journeys, then run lint,
  typecheck, unit/component tests, Playwright, and the production build.
- Update architecture, UI-design, and testing documentation to describe the new
  route and video-detail behavior.
