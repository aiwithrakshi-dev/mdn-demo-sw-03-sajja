/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import SajjaFilm from "../client/src/components/SajjaFilm";
import { SAJJA_FILM, filmChapterAt } from "../shared/film";

describe("landing recorded product film", () => {
  it("places the real player immediately after the hero and before the next section", () => {
    const source = readFileSync("client/src/pages/Landing.tsx", "utf8");
    expect(source).toMatch(
      /<\/section>\s*<SajjaFilm \/>\s*<section className="problem-section">/
    );
    expect(source).not.toContain("setPlaying");
    expect(source).not.toContain("Interactive product walkthrough");
  });
  it("renders the requested title and a poster-led native player without autoplay", () => {
    const html = renderToStaticMarkup(createElement(SajjaFilm));
    expect(html).toContain("See Sajja in action.");
    expect(html).toContain('preload="none"');
    expect(html).toContain('playsInline=""');
    expect(html).not.toContain('controls=""');
    expect(
      readFileSync("client/src/components/SajjaFilm.tsx", "utf8")
    ).toContain("controls={initialized}");
    expect(html).toContain(SAJJA_FILM.poster);
    expect(html).not.toContain("autoPlay");
    expect(html).not.toContain("<source");
    expect(html).not.toContain("<track");
  });
  it("provides a keyboard play button, transcript, disclosures and separate MP4 link", () => {
    const html = renderToStaticMarkup(createElement(SajjaFilm));
    expect(html).toContain('id="walkthrough-play"');
    expect(html).toContain("Play Sajja recorded demo, 2 min 10 sec");
    expect(html).toContain("Read the transcript");
    expect(html).toContain("Voiceover generated with AI");
    expect(html).toContain("simulated connections");
    expect(html).toContain(SAJJA_FILM.mp4);
  });
  it("keeps every media asset in managed public storage", () => {
    for (const path of [
      SAJJA_FILM.mp4,
      SAJJA_FILM.mobileMp4,
      SAJJA_FILM.webm,
      SAJJA_FILM.poster,
      SAJJA_FILM.captions,
      SAJJA_FILM.chaptersTrack,
    ])
      expect(path).toMatch(/^\/manus-storage\/public\//);
    expect(SAJJA_FILM.duration).toBe(130);
  });
  it("uses ordered audio-first chapter timestamps inside the movie duration", () => {
    expect(SAJJA_FILM.chapters).toHaveLength(9);
    SAJJA_FILM.chapters.forEach((chapter, index) => {
      expect(chapter.start).toBeLessThan(SAJJA_FILM.duration);
      expect(chapter.narration.length).toBeGreaterThan(20);
      if (index)
        expect(chapter.start).toBeGreaterThan(
          SAJJA_FILM.chapters[index - 1].start
        );
      expect(filmChapterAt(chapter.start)).toBe(index);
    });
  });
  it("keeps chapter selection correct just before a chapter boundary", () => {
    expect(filmChapterAt(15.49)).toBe(0);
    expect(filmChapterAt(15.5)).toBe(1);
    expect(filmChapterAt(129.99)).toBe(8);
  });
});
