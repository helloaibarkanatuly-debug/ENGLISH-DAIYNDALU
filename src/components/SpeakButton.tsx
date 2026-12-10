"use client";

import { Volume2 } from "lucide-react";
import { useState } from "react";
import { isTTSSupported, speak } from "@/lib/speech";

export function SpeakButton({
  text,
  label,
  rate = 1,
  size = "md",
  className = "",
  children,
}: {
  text: string;
  label: string;
  rate?: number;
  size?: "sm" | "md";
  className?: string;
  children?: React.ReactNode;
}) {
  const [speaking, setSpeaking] = useState(false);

  const onClick = () => {
    if (!isTTSSupported()) {
      window.dispatchEvent(new CustomEvent("eng1000:tts-unsupported"));
      return;
    }
    setSpeaking(true);
    speak(text, { rate, onEnd: () => setSpeaking(false) });
  };

  const dims = size === "sm" ? "h-8 min-w-8 text-sm" : "h-10 min-w-10";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex ${dims} items-center justify-center gap-1.5 rounded-xl border border-line bg-card px-2 font-medium transition hover:border-brand hover:text-brand ${
        speaking ? "border-brand text-brand" : ""
      } ${className}`}
    >
      <Volume2 className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
      {children}
    </button>
  );
}
