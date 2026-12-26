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
import { Link } from "react-router";

import { BrandLockup } from "@/components/brand";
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
    // Help first. News only once the team has posted some (lib/news.ts).
    {
      to: employer ? "/employer/help" : "/help",
      label: t("help"),
      Icon: LifeBuoy,
    },
    {
      to: employer ? "/employer/about" : "/about",
      label: t("about"),
      Icon: Info,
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

// Map view has no room for the footer: a tab shows when the pointer nears the map's bottom edge (or on keyboard focus),
// and clicking it slides the footer up over the map. Render inside the map's relative container. Wide screens only:
// phones have the list/map toggle there and reach the footer from the list view.
export function MapFooter() {
  const { t } = usePrefs();
  const [near, setNear] = useState(false);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const map = root.current?.parentElement;
    if (!map) return;
    // The strip stays click-through, so dragging the map near its bottom edge still works.
    const move = (e: PointerEvent) =>
      setNear(map.getBoundingClientRect().bottom - e.clientY < 72);
    const leave = () => setNear(false);
    map.addEventListener("pointermove", move);
    map.addEventListener("pointerleave", leave);
    return () => {
      map.removeEventListener("pointermove", move);
      map.removeEventListener("pointerleave", leave);
    };
  }, []);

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
    <div
      ref={root}
      className="pointer-events-none absolute inset-0 z-20 hidden md:block"
    >
      <div className="absolute inset-x-0 bottom-3 flex justify-center">
        <button
          ref={tab}
          type="button"
          aria-expanded={open}
          aria-controls="map-footer"
          onClick={() => setOpen(true)}
          className={cn(
            "pointer-events-auto flex items-center gap-1.5 rounded-full border bg-background/90 px-3.5 py-1.5 text-[13px] text-muted-foreground shadow-lg backdrop-blur transition-[opacity,translate,color] duration-200 hover:text-foreground focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none",
            near && !open
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2.5 opacity-0",
          )}
        >
          <ChevronUp className="size-4" aria-hidden />
          {t("help")} · {t("about")} · {t("contactAdmin")}
        </button>
      </div>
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
    </div>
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
