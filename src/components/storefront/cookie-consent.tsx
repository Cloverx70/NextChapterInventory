"use client";

import { Check, Cookie, Settings2, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";

const STORAGE_KEY = "nextchapter-cookie-consent";
const CONSENT_VERSION = 1;

type Consent = {
  version: number;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
};

function saveConsent(analytics: boolean, marketing: boolean) {
  const consent: Consent = {
    version: CONSENT_VERSION,
    necessary: true,
    analytics,
    marketing,
    updatedAt: new Date().toISOString(),
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
  window.dispatchEvent(new Event("nextchapter:consent-updated"));

  return consent;
}

export function getCookieConsent(): Consent | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const consent = JSON.parse(stored) as Consent;

    if (consent.version !== CONSENT_VERSION) return null;

    return consent;
  } catch {
    return null;
  }
}

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const consent = getCookieConsent();

    if (consent) {
      setAnalytics(consent.analytics);
      setMarketing(consent.marketing);
    } else {
      setVisible(true);
    }
  }, []);

  const acceptAll = () => {
    saveConsent(true, true);
    setVisible(false);
    setSettingsOpen(false);
  };

  const rejectOptional = () => {
    saveConsent(false, false);
    setVisible(false);
    setSettingsOpen(false);
  };

  const savePreferences = () => {
    saveConsent(analytics, marketing);
    setVisible(false);
    setSettingsOpen(false);
  };

  if (!visible) return null;

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-[100] px-3 pb-3 sm:px-6 sm:pb-6">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-[#E8DED2] bg-[#FAF7F2] shadow-[0_12px_60px_rgba(53,39,32,0.18)]">
          <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="flex gap-4">
              <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#F0E5D9] text-[#76202B] sm:flex">
                <Cookie size={23} strokeWidth={1.6} />
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#76202B]">
                    NextChapter / Your privacy
                  </span>
                  <ShieldCheck size={14} className="text-[#9B806B]" />
                </div>

                <h2 className="font-serif text-2xl text-[#352720] sm:text-3xl">
                  A little choice goes a long way.
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#806F62]">
                  We use essential storage to make our bookstore work and, with
                  your permission, optional technologies to understand visits
                  and improve your experience. You can accept all, reject
                  optional cookies or customise your choices.
                </p>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
                  <a
                    href="/privacy-policy"
                    className="text-[#76202B] underline underline-offset-4 hover:text-[#4D151D]"
                  >
                    Privacy Policy
                  </a>
                  <a
                    href="/cookie-policy"
                    className="text-[#76202B] underline underline-offset-4 hover:text-[#4D151D]"
                  >
                    Cookie Policy
                  </a>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row lg:min-w-[170px] lg:flex-col">
              <button
                onClick={acceptAll}
                className="flex items-center justify-center gap-2 rounded-full bg-[#76202B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5B1922]"
              >
                <Check size={15} />
                Accept all
              </button>

              <button
                onClick={rejectOptional}
                className="rounded-full border border-[#DCCDBF] px-6 py-3 text-sm font-semibold text-[#352720] transition hover:bg-[#F0E8DE]"
              >
                Reject optional
              </button>

              <button
                onClick={() => setSettingsOpen(true)}
                className="flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-[#806F62] transition hover:text-[#76202B]"
              >
                <Settings2 size={14} />
                Cookie settings
              </button>
            </div>
          </div>

          <div className="h-1 bg-[#76202B]" />
        </div>
      </div>

      {settingsOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#241A16]/55 px-4 py-6 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSettingsOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-settings-title"
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E8DED2] bg-[#FAF7F2] shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#E8DED2] p-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#76202B]">
                  Privacy preferences
                </p>
                <h2
                  id="cookie-settings-title"
                  className="mt-2 font-serif text-3xl text-[#352720]"
                >
                  Your choices.
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#806F62]">
                  {
                    "     Choose which optional technologies you're comfortable with."
                  }
                </p>
              </div>

              <button
                onClick={() => setSettingsOpen(false)}
                aria-label="Close cookie settings"
                className="rounded-full p-2 text-[#806F62] transition hover:bg-[#F0E8DE]"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-[#352720]">
                    Essential storage
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-[#806F62]">
                    Required for core functions such as cart persistence and
                    website security.
                  </p>
                  <span className="mt-2 inline-block text-xs font-semibold text-[#27865B]">
                    Always active
                  </span>
                </div>

                <div className="flex h-6 w-11 shrink-0 items-center justify-center rounded-full bg-[#76202B]">
                  <Check size={15} className="text-white" />
                </div>
              </div>

              <div className="h-px bg-[#E8DED2]" />

              <label className="flex cursor-pointer items-start justify-between gap-4">
                <span>
                  <span className="block font-semibold text-[#352720]">
                    Analytics
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-[#806F62]">
                    Helps us understand how visitors use the store and improve
                    the experience.
                  </span>
                </span>

                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(event) => setAnalytics(event.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-[#76202B]"
                />
              </label>

              <div className="h-px bg-[#E8DED2]" />

              <label className="flex cursor-pointer items-start justify-between gap-4">
                <span>
                  <span className="block font-semibold text-[#352720]">
                    Marketing
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-[#806F62]">
                    Allows advertising or marketing technologies to measure
                    campaigns and personalise promotions.
                  </span>
                </span>

                <input
                  type="checkbox"
                  checked={marketing}
                  onChange={(event) => setMarketing(event.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-[#76202B]"
                />
              </label>
            </div>

            <div className="flex flex-col gap-2 border-t border-[#E8DED2] bg-[#F4EEE6] p-5 sm:flex-row">
              <button
                onClick={rejectOptional}
                className="flex-1 rounded-full border border-[#DCCDBF] px-5 py-3 text-sm font-semibold text-[#352720] transition hover:bg-white"
              >
                Reject optional
              </button>

              <button
                onClick={savePreferences}
                className="flex-1 rounded-full bg-[#76202B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5B1922]"
              >
                Save my choices
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
