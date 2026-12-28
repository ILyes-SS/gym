"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/** Plays by itself unless the visitor asked for less motion or less data. The poster shows until then. */
export default function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (connection?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Rejects when the browser blocks autoplay; the button still works.
    video.current?.play().catch(() => {});
  }, []);

  return (
    <>
      <video
        ref={video}
        src="/media/hero.mp4"
        poster="/media/hero-poster.jpg"
        preload="none"
        muted
        loop
        playsInline
        aria-hidden
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute top-0 right-0 -z-10 aspect-video w-[150%] max-w-none mask-b-from-60% md:w-[86%] lg:w-[72%] md:mask-l-from-80%"
      />
      <button
        onClick={() => (playing ? video.current?.pause() : video.current?.play())}
        aria-label={playing ? "Pause background video" : "Play background video"}
        className="absolute top-3 right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-black/50 text-white hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-white"
      >
        {playing ? <Pause aria-hidden className="size-5" /> : <Play aria-hidden className="size-5" />}
      </button>
    </>
  );
}
