/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Play, Tag } from "lucide-react";
import { APP_NAME } from "@shared/credits";
import { SAJJA_FILM, filmChapterAt } from "@shared/film";
import { WhatsApp } from "./SajjaUI";
import "./SajjaFilm.css";

export default function SajjaFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const requestedTime = useRef(0);
  const [initialized, setInitialized] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const [mobile] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767px)").matches
  );

  useEffect(() => {
    if (!initialized) return;
    const video = videoRef.current;
    if (!video) return;
    video.load();
    video.focus();
    void video
      .play()
      .catch(() => setNotice("Press play in the player to start the video."));
  }, [initialized]);

  function requestPlayback(time = videoRef.current?.currentTime ?? 0) {
    requestedTime.current = time;
    setFailed(false);
    setNotice("");
    setCurrentTime(time);
    if (!initialized) {
      setInitialized(true);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= 1) video.currentTime = time;
    else video.load();
    void video
      .play()
      .catch(() => setNotice("Press play in the player to start the video."));
  }

  return (
    <section
      id="film"
      className="film-section wrap"
      aria-labelledby="film-heading"
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <Tag size={13} /> From catalog to confidence
          </span>
          <h2 id="film-heading">See {APP_NAME} in action.</h2>
        </div>
        <span className="muted small">
          Recorded product demo · {SAJJA_FILM.durationLabel}
        </span>
      </div>
      <div className="sajja-film-frame">
        <video
          ref={videoRef}
          controls={initialized}
          playsInline
          preload="none"
          poster={SAJJA_FILM.poster}
          width={1920}
          height={1080}
          tabIndex={initialized ? 0 : -1}
          aria-label={SAJJA_FILM.title}
          aria-describedby="film-description"
          onLoadedMetadata={() => {
            if (videoRef.current)
              videoRef.current.currentTime = requestedTime.current;
          }}
          onTimeUpdate={() =>
            setCurrentTime(videoRef.current?.currentTime ?? 0)
          }
          onPlaying={() => {
            setNotice("");
            setFailed(false);
          }}
          onError={() => {
            if (initialized) {
              setFailed(true);
              setNotice(
                "The video could not load. Try again or open the MP4 separately."
              );
            }
          }}
        >
          {initialized && (
            <>
              {mobile ? (
                <source src={SAJJA_FILM.mobileMp4} type="video/mp4" />
              ) : (
                <>
                  <source src={SAJJA_FILM.webm} type="video/webm" />
                  <source src={SAJJA_FILM.mp4} type="video/mp4" />
                </>
              )}
              {/* The delivered movie already has visible English captions. An optional
                native track is available without enabling a duplicate overlay. */}
              <track
                kind="captions"
                src={SAJJA_FILM.captions}
                srcLang="en"
                label="English (optional overlay)"
              />
              <track
                kind="chapters"
                src={SAJJA_FILM.chaptersTrack}
                srcLang="en"
                label="Chapters"
              />
            </>
          )}
          Your browser does not support video playback. Open the MP4 using the
          link below.
        </video>
        {!initialized && (
          <button
            id="walkthrough-play"
            type="button"
            className="sajja-film-play"
            onClick={() => requestPlayback(0)}
            aria-label={`Play ${APP_NAME} recorded demo, ${SAJJA_FILM.durationLabel}`}
          >
            <span className="sajja-film-play-icon">
              <Play size={24} fill="currentColor" />
            </span>
            <span>
              Watch the demo<small>{SAJJA_FILM.durationLabel}</small>
            </span>
          </button>
        )}
      </div>
      <p id="film-description" className="sajja-film-description">
        A guided look at the current demo, with actual app recordings and
        English captions. Fictional catalogs and simulated connections are
        clearly labelled.
      </p>
      <div className="sajja-film-status" role="status" aria-live="polite">
        {notice}
        {failed && (
          <button
            type="button"
            className="text-link"
            onClick={() => requestPlayback()}
          >
            Try again
          </button>
        )}
      </div>
      <div
        className="chapter-chips sajja-film-chapters"
        role="group"
        aria-label="Video chapters"
      >
        {SAJJA_FILM.chapters.map((chapter, index) => (
          <button
            type="button"
            key={chapter.label}
            className={
              initialized && filmChapterAt(currentTime) === index
                ? "active"
                : ""
            }
            aria-current={
              initialized && filmChapterAt(currentTime) === index
                ? "true"
                : undefined
            }
            onClick={() => requestPlayback(chapter.start)}
          >
            {chapter.label}
          </button>
        ))}
      </div>
      <div className="sajja-film-links">
        <span className="muted small">
          Voiceover generated with AI · English captions included
        </span>
        <a
          className="text-link"
          href={mobile ? SAJJA_FILM.mobileMp4 : SAJJA_FILM.mp4}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open MP4 separately <ArrowUpRight size={16} />
        </a>
        <a
          className="text-link"
          href={SAJJA_FILM.captions}
          target="_blank"
          rel="noopener noreferrer"
        >
          English caption file <ArrowUpRight size={16} />
        </a>
      </div>
      <details className="sajja-film-transcript">
        <summary>Read the transcript</summary>
        {SAJJA_FILM.chapters.map(chapter => (
          <div key={chapter.label}>
            <h3>{chapter.label}</h3>
            <p>{chapter.narration}</p>
          </div>
        ))}
      </details>
      <div className="sajja-film-contact">
        <span>Questions about the demo?</span>
        <WhatsApp />
      </div>
    </section>
  );
}
