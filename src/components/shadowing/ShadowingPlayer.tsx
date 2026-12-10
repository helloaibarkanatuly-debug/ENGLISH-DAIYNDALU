"use client";

import {
  ChevronLeft,
  ChevronRight,
  Languages,
  Mic,
  Pause,
  Play,
  Repeat,
  Rewind,
  Square,
  Turtle,
  MonitorPlay,
  BookOpen,
  GitCompareArrows,
  Volume2,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { Notice } from "@/components/Notice";
import { SAMPLE_TEXTS } from "@/data/samples";
import { useRecorder } from "@/lib/hooks";
import { isTTSSupported, speak, stopSpeaking } from "@/lib/speech";
import { formatTimestamp, parseTimedSubtitles, parseYouTubeId, splitSentences } from "@/lib/subtitles";
import { setPracticePlaying, useClientValue } from "@/lib/client";
import { loadYouTubeAPI, watchSegment, type YTPlayer } from "@/lib/youtube";

type Item = { text: string; start?: number; end?: number; translation?: string };
type Custom = { videoId: string | null; items: Item[]; timed: boolean };

function gapFor(text: string) {
  return Math.max(1800, text.length * 70);
}

export function ShadowingPlayer() {
  const t = useTranslations("shadowing");
  const tc = useTranslations("common");
  const tu = useTranslations("unsupported");
  const locale = useLocale();

  const [tab, setTab] = useState<"samples" | "youtube">("samples");
  const [sampleId, setSampleId] = useState(SAMPLE_TEXTS[0].id);
  const [url, setUrl] = useState("");
  const [subs, setSubs] = useState("");
  const [custom, setCustom] = useState<Custom | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [slow, setSlow] = useState(false);
  const [loop, setLoop] = useState(false);
  const [auto, setAuto] = useState(false);
  const [showTr, setShowTr] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ytError, setYtError] = useState(false);
  const ttsSupported = useClientValue(isTTSSupported, true);

  const recorder = useRecorder();
  const audioRef = useRef<HTMLAudioElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<(() => void) | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const afterEndRef = useRef<(() => void) | null>(null);

  const sample = SAMPLE_TEXTS.find((s) => s.id === sampleId) ?? SAMPLE_TEXTS[0];

  const items: Item[] = useMemo(() => {
    if (tab === "samples") {
      return sample.sentences.map((s) => ({ text: s.en, translation: s[locale] }));
    }
    return custom?.items ?? [];
  }, [tab, sample, custom, locale]);

  const videoId = tab === "youtube" ? (custom?.videoId ?? null) : null;
  const usesVideo = !!videoId && !!custom?.timed;
  const current = items[index];

  const stateRef = useRef({ items, slow, loop, auto, usesVideo });
  useEffect(() => {
    stateRef.current = { items, slow, loop, auto, usesVideo };
  }, [items, slow, loop, auto, usesVideo]);

  /* ---------- playback ---------- */

  const clearTimers = () => {
    pollRef.current?.();
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    pollRef.current = null;
    timeoutRef.current = null;
  };

  const stopAll = () => {
    clearTimers();
    afterEndRef.current = null;
    stopSpeaking();
    try {
      playerRef.current?.pauseVideo();
    } catch {
      // player not ready
    }
    audioRef.current?.pause();
    setPracticePlaying(false);
    setPlaying(false);
  };

  const handleEnded = (i: number) => {
    setPlaying(false);
    setPracticePlaying(false);
    const after = afterEndRef.current;
    if (after) {
      afterEndRef.current = null;
      after();
      return;
    }
    const { loop: isLoop, auto: isAuto, items: list } = stateRef.current;
    if (isLoop) {
      timeoutRef.current = window.setTimeout(() => playIndex(i), gapFor(list[i]?.text ?? ""));
    } else if (isAuto && i < list.length - 1) {
      timeoutRef.current = window.setTimeout(() => playIndex(i + 1), gapFor(list[i]?.text ?? ""));
    }
  };

  const playIndex = (i: number) => {
    const { items: list, slow: isSlow, usesVideo: video } = stateRef.current;
    const item = list[i];
    if (!item) return;
    clearTimers();
    stopSpeaking();
    audioRef.current?.pause();
    setIndex(i);
    setPlaying(true);
    const rate = isSlow ? 0.75 : 1;
    const player = playerRef.current;

    if (video && player && item.start !== undefined && item.end !== undefined) {
      const end = item.end;
      try {
        player.setPlaybackRate(rate);
        player.seekTo(item.start, true);
        player.playVideo();
      } catch {
        setYtError(true);
        setPlaying(false);
        return;
      }
      setPracticePlaying(true);
      pollRef.current = watchSegment(player, end, () => {
        pollRef.current = null;
        handleEnded(i);
      });
    } else {
      if (!isTTSSupported()) {
        setPlaying(false);
        return;
      }
      speak(item.text, { rate, onEnd: () => handleEnded(i) });
    }
  };

  const compare = () => {
    if (!recorder.audioUrl) return;
    playIndex(index);
    afterEndRef.current = () => {
      window.setTimeout(() => audioRef.current?.play(), 300);
    };
  };

  const select = (i: number) => {
    stopAll();
    setIndex(i);
  };

  // Called whenever the set of sentences changes.
  const resetPlayback = () => {
    stopAll();
    setIndex(0);
  };

  // A recording belongs to one sentence.
  const { clear: clearRecording } = recorder;
  useEffect(() => {
    clearRecording();
  }, [index, items, clearRecording]);

  // Stop everything on unmount.
  useEffect(
    () => () => {
      pollRef.current?.();
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
      stopSpeaking();
      setPracticePlaying(false);
    },
    [],
  );

  /* ---------- YouTube player ---------- */

  useEffect(() => {
    if (!videoId || !hostRef.current) return;
    const host = hostRef.current;
    const mount = document.createElement("div");
    mount.className = "h-full w-full";
    host.appendChild(mount);
    let player: YTPlayer | null = null;
    let cancelled = false;

    loadYouTubeAPI()
      .then((YT) => {
        if (cancelled) return;
        player = new YT.Player(mount, {
          videoId,
          width: "100%",
          height: "100%",
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
          events: {
            onReady: () => {
              if (!cancelled) playerRef.current = player;
            },
            onError: () => setYtError(true),
          },
        });
      })
      .catch(() => {
        if (!cancelled) setYtError(true);
      });

    return () => {
      cancelled = true;
      playerRef.current = null;
      try {
        player?.destroy();
      } catch {
        // ignore
      }
      host.innerHTML = "";
    };
  }, [videoId]);

  /* ---------- keyboard ---------- */

  const actionsRef = useRef({ playIndex, select, index, total: items.length });
  useEffect(() => {
    actionsRef.current = { playIndex, select, index, total: items.length };
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      const a = actionsRef.current;
      if (!a.total) return;
      if (e.key === " ") {
        e.preventDefault();
        a.playIndex(a.index);
      } else if (e.key === "ArrowRight") {
        a.select(Math.min(a.total - 1, a.index + 1));
      } else if (e.key === "ArrowLeft") {
        a.select(Math.max(0, a.index - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ---------- custom material ---------- */

  const loadCustom = () => {
    setFormError(null);
    setYtError(false);
    resetPlayback();
    let id: string | null = null;
    if (url.trim()) {
      id = parseYouTubeId(url);
      if (!id) {
        setFormError(t("invalidUrl"));
        return;
      }
    }
    const cues = parseTimedSubtitles(subs);
    if (cues.length && id) {
      setCustom({
        videoId: id,
        timed: true,
        items: cues.map((c) => ({ text: c.text, start: c.start, end: c.end })),
      });
      return;
    }
    const sentences = cues.length ? cues.map((c) => c.text) : splitSentences(subs);
    if (!sentences.length) {
      setFormError(t("noSentences"));
      return;
    }
    setCustom({ videoId: id, timed: false, items: sentences.map((text) => ({ text })) });
  };

  const recorderMessage =
    recorder.error === "denied"
      ? tu("micDenied")
      : recorder.error === "insecure"
        ? tu("insecure")
        : recorder.error === "unsupported" || !recorder.supported
          ? tu("recorder")
          : null;

  const needsTTS = items.length > 0 && !usesVideo;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-6">
        {/* Source tabs */}
        <div className="inline-flex rounded-xl border border-line bg-card p-1" role="tablist">
          {(
            [
              ["samples", t("tabSamples"), BookOpen],
              ["youtube", t("tabYoutube"), MonitorPlay],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => {
                resetPlayback();
                setTab(key);
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                tab === key ? "bg-brand text-white dark:text-bg" : "text-muted hover:text-fg"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {tab === "samples" ? (
          <div>
            <p className="mb-2 font-semibold">{t("chooseText")}</p>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {SAMPLE_TEXTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    resetPlayback();
                    setSampleId(s.id);
                  }}
                  aria-pressed={s.id === sampleId}
                  className={`rounded-xl border p-3 text-left transition ${
                    s.id === sampleId ? "border-brand bg-brand-soft" : "border-line bg-card hover:border-brand"
                  }`}
                >
                  <span className="block font-semibold" lang="en">
                    {s.title.en}
                  </span>
                  <span className="block text-sm text-muted">
                    {s.title[locale]} · {tc(`levels.${s.level}`)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <form
            className="space-y-4 rounded-2xl border border-line bg-card p-5"
            onSubmit={(e) => {
              e.preventDefault();
              loadCustom();
            }}
          >
            <label className="block">
              <span className="mb-1 block font-semibold">{t("youtubeLabel")}</span>
              <input
                type="url"
                inputMode="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={t("youtubePlaceholder")}
                className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 outline-none focus:border-brand"
              />
            </label>
            <label className="block">
              <span className="mb-1 block font-semibold">{t("subtitlesLabel")}</span>
              <textarea
                value={subs}
                onChange={(e) => setSubs(e.target.value)}
                placeholder={t("subtitlesPlaceholder")}
                rows={7}
                spellCheck={false}
                className="w-full rounded-xl border border-line bg-bg px-3 py-2.5 font-mono text-sm outline-none focus:border-brand"
              />
              <span className="mt-1 block text-sm text-muted">{t("subtitlesHelp")}</span>
            </label>
            {formError && <Notice>{formError}</Notice>}
            <button
              type="submit"
              className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-strong dark:text-bg"
            >
              {t("load")}
            </button>
          </form>
        )}

        {tab === "youtube" && custom && (
          <Notice tone="info">{custom.timed && videoId ? t("videoMode") : t("ttsMode")}</Notice>
        )}

        {videoId && (
          <div className="overflow-hidden rounded-2xl border border-line bg-black">
            <div ref={hostRef} className="aspect-video w-full" />
          </div>
        )}
        {ytError && <Notice>{tu("youtube")}</Notice>}
        {needsTTS && !ttsSupported && <Notice title={tu("title")}>{tu("tts")}</Notice>}

        {/* Current sentence */}
        {current && (
          <section className="rounded-3xl border border-line bg-card p-5 md:p-7">
            <div className="flex items-center justify-between gap-3 text-sm text-muted">
              <span>{tc("sentenceOf", { current: index + 1, total: items.length })}</span>
              {current.start !== undefined && current.end !== undefined && (
                <span className="font-mono">
                  {t("cueTime", { start: formatTimestamp(current.start), end: formatTimestamp(current.end) })}
                </span>
              )}
            </div>
            <p lang="en" className="mt-3 text-2xl font-semibold leading-snug md:text-3xl">
              {current.text}
            </p>
            {current.translation && showTr && (
              <p className="mt-3 text-lg text-muted">{current.translation}</p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => select(Math.max(0, index - 1))}
                disabled={index === 0}
                aria-label={tc("prev")}
                className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-line disabled:opacity-40"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => (playing ? stopAll() : playIndex(index))}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-strong dark:text-bg"
              >
                {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                {playing ? tc("stop") : t("playSentence")}
              </button>
              <button
                type="button"
                onClick={() => playIndex(index)}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:border-brand"
              >
                <Rewind className="h-5 w-5" />
                {t("repeatSentence")}
              </button>
              <button
                type="button"
                onClick={() => select(Math.min(items.length - 1, index + 1))}
                disabled={index >= items.length - 1}
                aria-label={tc("next")}
                className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-line disabled:opacity-40"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Toggle active={slow} onClick={() => setSlow((v) => !v)} icon={<Turtle className="h-4 w-4" />}>
                {tc("slowMode")}
              </Toggle>
              <Toggle active={loop} onClick={() => setLoop((v) => !v)} icon={<Repeat className="h-4 w-4" />}>
                {t("loopSentence")}
              </Toggle>
              <Toggle
                active={auto}
                onClick={() => setAuto((v) => !v)}
                icon={<ChevronRight className="h-4 w-4" />}
              >
                {t("autoAdvance")}
              </Toggle>
              {items.some((i) => i.translation) && (
                <Toggle
                  active={showTr}
                  onClick={() => setShowTr((v) => !v)}
                  icon={<Languages className="h-4 w-4" />}
                >
                  {showTr ? tc("hideTranslation") : tc("showTranslation")}
                </Toggle>
              )}
            </div>

            {/* Recorder */}
            <div className="mt-6 rounded-2xl bg-bg p-4">
              {recorderMessage ? (
                <Notice title={tu("title")}>{recorderMessage}</Notice>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    {recorder.recording ? (
                      <button
                        type="button"
                        onClick={recorder.stop}
                        className="recording-pulse inline-flex h-12 items-center gap-2 rounded-xl bg-bad px-5 font-semibold text-white"
                      >
                        <Square className="h-5 w-5" />
                        {t("stopRecording")}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          stopAll();
                          void recorder.start();
                        }}
                        className="inline-flex h-12 items-center gap-2 rounded-xl border border-bad/50 px-5 font-semibold text-bad hover:bg-bad-soft"
                      >
                        <Mic className="h-5 w-5" />
                        {t("record")}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!recorder.audioUrl}
                      onClick={() => {
                        stopAll();
                        void audioRef.current?.play();
                      }}
                      className="inline-flex h-12 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:border-brand disabled:opacity-40"
                    >
                      <Volume2 className="h-5 w-5" />
                      {t("playMine")}
                    </button>
                    <button
                      type="button"
                      disabled={!recorder.audioUrl}
                      onClick={compare}
                      className="inline-flex h-12 items-center gap-2 rounded-xl border border-line px-4 font-semibold hover:border-brand disabled:opacity-40"
                    >
                      <GitCompareArrows className="h-5 w-5" />
                      {t("compare")}
                    </button>
                  </div>
                  <p className="mt-3 text-sm text-muted">
                    {recorder.recording ? t("recording") : recorder.audioUrl ? null : t("noRecording")}
                  </p>
                  {recorder.audioUrl && (
                    <audio ref={audioRef} src={recorder.audioUrl} controls className="mt-2 w-full" />
                  )}
                </>
              )}
            </div>
          </section>
        )}
      </div>

      {/* Sidebar: sentence list + how-to */}
      <aside className="space-y-6">
        {items.length > 0 && (
          <div className="rounded-2xl border border-line bg-card p-4">
            <h2 className="mb-3 font-bold">{t("sentences")}</h2>
            <ol className="max-h-[28rem] space-y-1 overflow-y-auto pr-1">
              {items.map((item, i) => (
                <li key={`${i}-${item.text}`}>
                  <button
                    type="button"
                    onClick={() => playIndex(i)}
                    className={`w-full rounded-xl px-3 py-2 text-left text-[0.95rem] transition ${
                      i === index ? "bg-brand-soft font-semibold text-brand-strong" : "hover:bg-bg"
                    }`}
                  >
                    <span className="mr-2 text-muted">{i + 1}.</span>
                    <span lang="en">{item.text}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}
        <div className="rounded-2xl border border-line bg-card p-4">
          <h2 className="mb-3 font-bold">{t("howTitle")}</h2>
          <ol className="list-decimal space-y-2 pl-5 text-[0.95rem] text-muted marker:text-brand">
            <li>{t("how1")}</li>
            <li>{t("how2")}</li>
            <li>{t("how3")}</li>
            <li>{t("how4")}</li>
          </ol>
        </div>
      </aside>
    </div>
  );
}

function Toggle({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition ${
        active ? "border-brand bg-brand-soft text-brand-strong" : "border-line hover:border-brand"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}
