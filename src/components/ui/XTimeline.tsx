"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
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
const CONSENT_KEY = "x-embed-consent";

// Remembered consent for loading X's embed (which sets third-party cookies).
// Storage can be unavailable (private mode, blocked site data), so every
// access is guarded and the component works without it.
const consentListeners = new Set<() => void>();
let sessionConsent = false;

function readStoredConsent(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribeConsent(listener: () => void) {
  consentListeners.add(listener);
  return () => consentListeners.delete(listener);
}

function grantConsent() {
  try {
    window.localStorage.setItem(CONSENT_KEY, "1");
  } catch {
    // Not persisted; consent still applies for this page view.
  }
  sessionConsent = true;
  consentListeners.forEach((listener) => listener());
}

interface XTimelineProps {
  handle: string;
  profileUrl: string;
}

/**
 * Official X profile timeline behind a click-to-load consent step: nothing is
 * requested from X until the visitor agrees (remembered for later visits).
 * Falls back to a plain link if the widget is blocked or renders nothing.
 */
export default function XTimeline({ handle, profileUrl }: XTimelineProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const consent = useSyncExternalStore(
    subscribeConsent,
    () => sessionConsent || readStoredConsent(),
    () => false,
  );
  const active = consent && inView;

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
    if (!active || status === "failed") return;
    const timer = setTimeout(() => {
      const iframe = targetRef.current?.querySelector("iframe");
      const height = iframe?.getBoundingClientRect().height ?? 0;
      if (height < 50) setStatus("failed");
    }, LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [active, status]);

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

  const pending = active && status !== "loaded" && status !== "failed";
  const showCard = status !== "loaded";

  const profileLink = (
    <a
      href={profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="link-slide text-sm font-medium text-accent"
    >
      See my latest posts on X →
    </a>
  );

  return (
    <div
      ref={wrapperRef}
      className="relative rounded-2xl border border-border bg-surface overflow-hidden"
      style={{ minHeight: pending ? TIMELINE_HEIGHT : undefined }}
    >
      {active && (
        <Script
          src="https://platform.twitter.com/widgets.js"
          strategy="afterInteractive"
          onReady={renderTimeline}
          onError={() => setStatus("failed")}
        />
      )}

      {/* X injects its iframe here; React never renders children into it. */}
      <div ref={targetRef} className="px-2" />

      {showCard && (
        <div
          className={`flex flex-col items-center justify-center gap-4 p-10 text-center ${
            pending ? "absolute inset-0" : ""
          }`}
        >
          <span className="w-12 h-12 rounded-full bg-accent-soft text-accent flex items-center justify-center">
            <XIcon size={20} />
          </span>

          {!consent ? (
            <>
              <p className="text-text-secondary text-sm max-w-xs">
                Posts are loaded from X, which may set cookies on your device.
              </p>
              <button
                type="button"
                onClick={grantConsent}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-text-primary text-background text-sm font-medium hover:bg-accent-strong transition-colors duration-300 cursor-pointer"
              >
                Load posts from X
              </button>
              {profileLink}
            </>
          ) : status === "failed" ? (
            <>
              <p className="text-text-secondary text-sm max-w-xs">
                Short takes on HealthTech, founders and building what&apos;s next.
              </p>
              {profileLink}
            </>
          ) : (
            <p className="text-text-muted text-sm" aria-live="polite">
              Loading latest posts…
            </p>
          )}
        </div>
      )}
    </div>
  );
}
