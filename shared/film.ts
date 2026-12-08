/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { APP_NAME } from "./credits";

export const SAJJA_FILM = {
  title: `${APP_NAME} — recorded product demo`,
  duration: 130,
  durationLabel: "2 min 10 sec",
  appVersion: "34baff167595e0a483a51a1fa3e4b8e219dc95bf",
  poster: "/manus-storage/public/poster_cf49faa9.webp",
  mp4: "/manus-storage/public/sajja-personal-demo-1080p_cea9472a.mp4",
  mobileMp4: "/manus-storage/public/sajja-personal-demo-720p_681e5ef6.mp4",
  webm: "/manus-storage/public/sajja-personal-demo-1080p_3f4d57c8.webm",
  captions: "/manus-storage/public/captions.en_9566a7d5.vtt",
  chaptersTrack: "/manus-storage/public/chapters_f2f0b23c.vtt",
  chapters: [
    {
      label: "Introduction",
      start: 0,
      narration:
        "Welcome to Sajja, the catalog optimizer that gets your products ready for AI shopping agents. This personalised walkthrough shows today's working demo, with fictional store data and simulated connections clearly labelled.",
    },
    {
      label: "Store setup",
      start: 15.5,
      narration:
        "Choose a Shopify or WooCommerce store, or start with a CSV. Explore the guided onboarding and fictional catalogs. Full import mapping is still in development, so this is a demo, not a live store connection.",
    },
    {
      label: "Catalog readiness",
      start: 29.9333333333,
      narration:
        "Browse the catalog and its readiness scores. Filter products, then inspect the issues that need attention. These scores reflect the demo's current checks.",
    },
    {
      label: "Evidence first",
      start: 41.3,
      narration:
        "Open a product to review its details and text-based suggestions. Read the evidence and confidence. Unknown materials, origins and legal declarations should never be filled with invented facts.",
    },
    {
      label: "Bulk controls",
      start: 56.2666666667,
      narration:
        "Select products in the grid and review the bulk-edit controls. Recorded bulk changes can be undone. The advanced variant grid and size-normalisation tools remain in development.",
    },
    {
      label: "India declarations",
      start: 69.4666666667,
      narration:
        "Inspect the mandatory declarations for packaged products. Owners and compliance reviewers control acceptance, while editors cannot approve legal details. Keep these fields human-reviewed.",
    },
    {
      label: "Feed previews",
      start: 82.7333333333,
      narration:
        "Browse feed versions, open a preview and download the current outputs. Blocking products are excluded by the demo's checks. These are generic mappings: validate them against current publisher specifications.",
    },
    {
      label: "Simulated results",
      start: 97.6333333333,
      narration:
        "Explore the simulated shopper results and read the reasons behind each pick. This is a current-snapshot demonstration, not a live assistant placement or a verified before-and-after result. Team, settings and activity keep the workspace organised.",
    },
    {
      label: "Contact",
      start: 114.8333333333,
      narration:
        "Designed and developed by MyDesignNexus. Contact us on WhatsApp at plus nine one, eight eight six one, two four one nine eight four, to explore the Sajja demo.",
    },
  ],
} as const;

export function filmChapterAt(time: number): number {
  let chapter = 0;
  SAJJA_FILM.chapters.forEach((entry, index) => {
    if (time >= entry.start) chapter = index;
  });
  return chapter;
}
