import {
  ArrowRight,
  ChevronUp,
  Info,
  LifeBuoy,
  Mail,
  Newspaper,
  Search,
  Store,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";

import { BrandLockup } from "@/components/brand";
import { MessengerLogo } from "@/components/brand-logos";
import { useAuth } from "@/lib/auth";
import { posts } from "@/lib/news";
import { usePrefs } from "@/lib/prefs";
import { cn } from "@/lib/utils";

// Footer for the long public pages (/employer, job list view). Help points to the side the visitor is on.
// Three blocks: brand + socials, site links, and (guests only) a card to the other side (job seeker ⇄ employer):
// a signed-in account has one role (ADR-011), so the other side is no use to it.
const SOCIALS = [
  {
    href: "https://www.facebook.com/hanganwiang/",
    label: "Facebook",
    Logo: FacebookLogo,
    hover: "hover:border-[#0866FF] hover:text-[#0866FF]",
  },
  {
    href: "https://m.me/hanganwiang",
    label: "Messenger",
    Logo: MessengerLogo,
    hover: "hover:border-[#0866FF] hover:text-[#0866FF]",
  },
  {
    href: "https://www.tiktok.com/@hanganwiang2027",
    label: "TikTok",
    Logo: TikTokLogo,
    hover: "hover:border-foreground hover:text-foreground",
  },
  {
    href: "https://www.youtube.com/@hanganwiang",
    label: "YouTube",
    Logo: YouTubeLogo,
    hover: "hover:border-[#FF0000] hover:text-[#FF0000]",
  },
  {
    href: "https://www.instagram.com/hanganwiang/",
    label: "Instagram",
    Logo: InstagramLogo,
    hover: "hover:border-[#E4405F] hover:text-[#E4405F]",
  },
  {
    href: "https://www.linkedin.com/in/hanganwiang/",
    label: "LinkedIn",
    Logo: LinkedInLogo,
    hover: "hover:border-[#0A66C2] hover:text-[#0A66C2]",
  },
];

export function SiteFooter({
  employer = false,
  className,
}: {
  employer?: boolean;
  className?: string;
}) {
  const { t } = usePrefs();
  const { session } = useAuth();
  const links = [
    // About first, then help. News only once the team has posted some (lib/news.ts).
    {
      to: employer ? "/employer/about" : "/about",
      label: t("about"),
      Icon: Info,
    },
    {
      to: employer ? "/employer/help" : "/help",
      label: t("help"),
      Icon: LifeBuoy,
    },
    ...(posts.length > 0 && !employer
      ? [{ to: "/news", label: t("news"), Icon: Newspaper }]
      : []),
    { to: "/contact", label: t("contactAdmin"), Icon: Mail },
  ];
  const other = employer
    ? { to: "/", title: t("findJob"), hint: t("footerFindHint"), Icon: Search }
    : {
        to: "/employer",
        title: t("forEmployers"),
        hint: t("footerPostHint"),
        Icon: Store,
      };
  return (
    <footer className={cn("border-t bg-muted/30", className)}>
      <div className="mx-auto grid max-w-[1600px] gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr] lg:px-6">
        <div className="grid content-start gap-4">
          <Link to={employer ? "/employer" : "/"} className="w-fit">
            <BrandLockup sub={t("place")} />
          </Link>
          <p className="max-w-xs text-sm text-muted-foreground">
            {t("footerNote")}
          </p>
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              {t("footerFollow")}
            </p>
            <div className="flex flex-wrap gap-2">
              {SOCIALS.map(({ href, label, Logo, hover }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors",
                    hover,
                  )}
                >
                  <Logo className="size-4" />
                  <span aria-hidden>{label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <nav aria-label="footer" className="grid content-start gap-1">
          <p className="mb-1 text-xs font-medium text-muted-foreground">
            {t("footerMenu")}
          </p>
          {links.map(({ to, label, Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex w-fit items-center gap-2.5 rounded-md py-1.5 text-sm hover:text-primary"
            >
              <Icon
                className="size-4 text-muted-foreground group-hover:text-primary"
                aria-hidden
              />
              {label}
            </Link>
          ))}
        </nav>

        {!session && (
          <Link
            to={other.to}
            className="group flex h-fit items-start gap-3 rounded-xl border bg-background p-4 transition-colors hover:border-primary sm:col-span-2 lg:col-span-1"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-strong">
              <other.Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{other.title}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {other.hint}
              </span>
            </span>
            <ArrowRight
              className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none"
              aria-hidden
            />
          </Link>
        )}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-4 text-xs text-muted-foreground lg:px-6">
          <span>© 2026 {t("brand")}</span>
          <Link to="/privacy" className="hover:text-foreground">
            {t("privacy")}
          </Link>
          <Link to="/terms" className="hover:text-foreground">
            {t("terms")}
          </Link>
        </div>
      </div>
    </footer>
  );
}

// Map view has no room for the footer: a bar pinned to the bottom of the job list opens it as a drawer over the page.
// Render as the last child of the list's scrolling flex column. Phones reach the footer from the list view instead.
export function MapFooter() {
  const { t } = usePrefs();
  const [open, setOpen] = useState(false);
  const tab = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    drawer.current
      ?.querySelector<HTMLElement>("nav a")
      ?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  function close() {
    setOpen(false);
    tab.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <div className="sticky -bottom-4 z-10 -mx-4 mt-auto -mb-4 border-t bg-background/90 backdrop-blur lg:-mx-6">
        <button
          ref={tab}
          type="button"
          aria-expanded={open}
          aria-controls="map-footer"
          onClick={() => setOpen(true)}
          className="flex w-full items-center justify-center gap-1.5 px-4 py-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
        >
          <ChevronUp className="size-4" aria-hidden />
          {t("about")} · {t("help")} · {t("contactAdmin")}
        </button>
      </div>
      {createPortal(
        <div className="pointer-events-none fixed inset-0 z-40 hidden md:block">
          <div
            onClick={close}
            className={cn(
              "absolute inset-0 bg-black/25 transition-opacity duration-300 motion-reduce:transition-none",
              open ? "pointer-events-auto opacity-100" : "opacity-0",
            )}
          />
          <div
            ref={drawer}
            id="map-footer"
            inert={!open}
            className={cn(
              "pointer-events-auto absolute inset-x-0 bottom-0 rounded-t-2xl border-t bg-background shadow-[0_-12px_32px_rgb(0_0_0/0.25)] transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none",
              open ? "translate-y-0" : "translate-y-full",
            )}
          >
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={close}
                aria-label={t("cancel")}
                className="h-1.5 w-10 rounded-full bg-border"
              />
            </div>
            <button
              type="button"
              onClick={close}
              aria-label={t("cancel")}
              className="absolute top-2.5 right-3 grid size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
            <SiteFooter className="border-t-0 [&>div]:pt-4" />
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

// Facebook logo from Simple Icons 16.41.0 (CC0, icons/facebook.svg); lucide-react has no brand icons.
function FacebookLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
    </svg>
  );
}

// TikTok logo from Simple Icons (CC0, icons/tiktok.svg).
function TikTokLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

// YouTube logo from Simple Icons (CC0, icons/youtube.svg).
function YouTubeLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

// Instagram logo from Simple Icons (CC0, icons/instagram.svg).
function InstagramLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077" />
    </svg>
  );
}

// LinkedIn logo from Simple Icons 10.4.0 (CC0, icons/linkedin.svg); later versions dropped it.
function LinkedInLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}
