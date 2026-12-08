<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->
# Landing page recorded demo integration

The delivered 130-second current-demo film replaces the former timed/simulated interactive walkthrough in the existing `#film` section. `SajjaFilm` is inserted immediately after the hero and before the problem section. The heading remains “See Sajja in action.” and the hero watch link still targets the film and its keyboard-focusable play button.

All six browser assets are stored in managed public file storage under immutable upload keys. `shared/film.ts` keeps the media paths, exact chapter timestamps, duration, original recorded app checkpoint and spoken transcript together. No large media files are added to Git and no runtime credentials reach the browser.

The player reserves a responsive 16:9 frame, uses the delivered poster, native playback controls and `playsInline`, and never autoplays on page load. Video sources and text tracks are mounted only after an explicit play/chapter action; the video is `preload="none"`. Narrow screens receive the 720p MP4; desktop receives WebM with 1080p MP4 fallback. Chapter chips seek to audio-first timestamps. A readable transcript, separate MP4 and caption-file links, AI-voice disclosure and WhatsApp contact are supplied.

English captions are already burned into the delivered movie and therefore visible by default. An optional native English caption track is available but not activated automatically, avoiding duplicate caption overlays. Chapters are exposed through an additional VTT track and explicit accessible buttons.

The current-demo/fictional-catalog/simulated-connection limitations remain visible. This embedding does not certify full product acceptance, publisher feed validation or frame-exact click synchronization. It does not add the original specification's database video index or guide-page standalone clip integrations. Those full-product gates remain open.

HTTP checks of all six storage assets passed. All three video formats return `206 Partial Content` with correct content types/content ranges for byte-range requests, and both VTT files begin with `WEBVTT`. Evidence: `FILM_STORAGE_CHECK.json`.

The feature is saved through the managed checkpoint workflow; automatic publication is disabled, and no publish operation is requested for this change.

Final verification: TypeScript passed; all 18 tests passed, including six focused film tests; production build passed; static attribution scope passed. Runtime health returned HTTP 200. Native controls become available after explicit initialization, avoiding an empty/dead native play control before media sources are mounted. No browser screenshot or full release audit is claimed for this scoped update.
