"use client";

export type YTPlayer = {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  setPlaybackRate(rate: number): void;
  destroy(): void;
};

type YTPlayerOptions = {
  videoId: string;
  width?: string | number;
  height?: string | number;
  playerVars?: Record<string, string | number>;
  events?: {
    onReady?: () => void;
    onError?: () => void;
  };
};

type YTNamespace = {
  Player: new (element: HTMLElement, options: YTPlayerOptions) => YTPlayer;
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;

/** Loads the YouTube IFrame Player API once. */
export function loadYouTubeAPI(timeoutMs = 15000): Promise<YTNamespace> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      apiPromise = null;
      reject(new Error("YouTube API timeout"));
    }, timeoutMs);

    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      window.clearTimeout(timer);
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error("YouTube API missing"));
    };

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timer);
      apiPromise = null;
      reject(new Error("YouTube API failed to load"));
    };
    document.head.appendChild(script);
  });

  return apiPromise;
}

/**
 * Polls the player until it reaches `end` seconds, then pauses it and calls `onEnd`.
 * Returns a function that cancels the watch.
 */
export function watchSegment(player: YTPlayer, end: number, onEnd: () => void): () => void {
  const startedAt = performance.now();
  const id = window.setInterval(() => {
    // Right after seekTo the player may still report the old position.
    if (performance.now() - startedAt < 400) return;
    let time = 0;
    try {
      time = player.getCurrentTime();
    } catch {
      return;
    }
    if (time >= end - 0.05) {
      window.clearInterval(id);
      try {
        player.pauseVideo();
      } catch {
        // ignore
      }
      onEnd();
    }
  }, 80);
  return () => window.clearInterval(id);
}
