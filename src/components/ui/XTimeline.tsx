"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { XIcon } from "@/components/ui/BrandIcons";

interface TwttrWidgets {
  widgets: {
    createTimeline: (
      source: { sourceType: "profile"; screenName: string },
      target: HTMLElement,
      options?: Record<string, unknown>,
    ) => Promise<HTMLElement | undefined>;
  };
}

declare global {
  interface Window {
    twttr?: TwttrWidgets;
  }
}

type Status = "idle" | "loading" | "loaded" | "failed";

const LOAD_TIMEOUT_MS = 8000;
const TIMELINE_HEIGHT = 560;

interface XTimelineProps {
  handle: string;
  profileUrl: string;
}

/**
 * Official X profile timeline, loaded only once the section scrolls near the
 * viewport. Falls back to a plain link if the widget is blocked or fails.
 */
export default function XTimeline({ handle, profileUrl }: XTimelineProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  // Defer loading X's script until the timeline is close to the viewport.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // If no visible timeline appears in time (ad blocker, X rate-limiting
  // logged-out visitors, outage), show the fallback. X can resolve
  // createTimeline with a zero-height iframe, so check the rendered size.
  useEffect(() => {
    if (!inView || status === "failed") return;
    const timer = setTimeout(() => {
      const iframe = targetRef.current?.querySelector("iframe");
      const height = iframe?.getBoundingClientRect().height ?? 0;
      if (height < 50) setStatus("failed");
    }, LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [inView, status]);

  const renderTimeline = () => {
    const target = targetRef.current;
    if (!target || !window.twttr || target.childElementCount > 0) return;
    setStatus("loading");
    window.twttr.widgets
      .createTimeline({ sourceType: "profile", screenName: handle }, target, {
        height: TIMELINE_HEIGHT,
        theme: "light",
        chrome: "noheader nofooter noborders transparent",
        dnt: true,
      })
      .then((el) => setStatus(el ? "loaded" : "failed"))
      .catch(() => setStatus("failed"));
  };

  const showFallback = status !== "loaded";

  return (
    <div
      ref={wrapperRef}
      className="relative rounded-2xl border border-border bg-surface overflow-hidden"
      style={{ minHeight: status === "failed" ? undefined : TIMELINE_HEIGHT }}
    >
      {inView && (
        <Script
          src="https://platform.twitter.com/widgets.js"
          strategy="afterInteractive"
          onReady={renderTimeline}
          onError={() => setStatus("failed")}
        />
      )}

      {/* X injects its iframe here; React never renders children into it. */}
      <div ref={targetRef} className="px-2" />

      {showFallback && (
        <div
          className={`flex flex-col items-center justify-center gap-4 p-10 text-center ${
            status === "failed" ? "" : "absolute inset-0"
          }`}
        >
          <span className="w-12 h-12 rounded-full bg-accent-soft text-accent flex items-center justify-center">
            <XIcon size={20} />
          </span>
          {status === "failed" ? (
            <p className="text-text-secondary text-sm max-w-xs">
              Short takes on HealthTech, founders and building what&apos;s next.
            </p>
          ) : (
            <p className="text-text-muted text-sm" aria-live="polite">
              Loading latest posts…
            </p>
          )}
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-slide text-sm font-medium text-accent"
          >
            See my latest posts on X →
          </a>
        </div>
      )}
    </div>
  );
}
