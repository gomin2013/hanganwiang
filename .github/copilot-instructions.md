# GitHub Copilot Instructions — หางานเวียง · HaNganWiang

## Project Context

**หางานเวียง (HaNganWiang)** is a local job board for อ.เชียงแสน จ.เชียงราย, expanding district by district.
Candidates find work near home on a map; small employers (shops, hotels, farms, the port) post jobs and find people.
UI in Thai, Lao and Burmese, because many workers come from Laos and Myanmar.

### Key Information
- **Current Phase:** Phase 0: research + clickable static UI prototype with mock data (`.prototype/`)
- **Technology:** Vite, React 19, TypeScript, Tailwind v4, shadcn/ui, mapcn (MapLibre GL), react-router
- **Backend:** not chosen yet; the prototype keeps state in memory
- **Languages:** Thai (source), Lao and Burmese (AI translated, marked as not reviewed)
- **Local dev:** `mise run build` → `mise run cert` → `mise run dev` → https://dev.hanganwiang.com

---

## Product Rules (do not break)

1. **Candidates never pay.** Revenue comes from employers only (Thai employment agency law).
2. **Personal data needs consent (PDPA).** Phone, LINE and photos are shown to an employer only after the
   candidate applies or unlocks; maps show the subdistrict, never a home address.
3. **No scraping.** Never scrape Facebook, LINE OpenChat or any site whose ToS forbids it. Job data comes
   from employers posting themselves, or from an API/feed we are allowed to use.
4. **Mock data is invented.** No real people, phone numbers or listings in `src/mock/`.
5. **One accent colour.** Brand blue `#0b72ff` (light) / `#3d8eff` (dark); everything else neutral.
6. **Every string goes through i18n** (`src/lib/i18n.ts`); Thai is the fallback. The brand name stays Thai.

---

## Code Style & Conventions

- `npm run lint` (oxlint) and `npm run build` (`tsc -b`) must pass; no new warnings outside `components/ui/`.
- `components/ui/` is shadcn/mapcn vendored code: edit only when needed.
- Zones live in `src/zones/{candidate,recruiter,admin}/`; shared pieces in `src/components/`.
- Tailwind utilities only; tokens in `src/index.css`. Use `min-h-[100dvh]`, not `h-screen`.
- Icons: lucide-react (shipped with shadcn and mapcn). No emoji in UI.
- Secrets go in `fnox.toml` (age-encrypted), never in code or `.env` files in git.

## Commits

`2026 <Verb> <Thing> (<Part>).` — e.g. `2026 Added Static UI Prototype (Prototype).`
Work on `main` (a `develop` branch comes later). No `Co-Authored-By` lines. Do not push without review.
