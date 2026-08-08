export const revalidate = false;

export async function GET() {
  return Response.json(
    {
      name: "Enpani Audio Library",
      short_name: "Enpani",
      description:
        "A calm digital spiritual library for devotional audio and related wisdom.",
      start_url: "/",
      display: "standalone",
      background_color: "#fbf7ed",
      theme_color: "#5d1420",
    },
    { headers: { "content-type": "application/manifest+json; charset=utf-8" } },
  );
}
