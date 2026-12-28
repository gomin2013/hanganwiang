// Job news (ADR-008): posts the team writes. Never copied listings: other sites get a short title + link out.
// Empty = the "ข่าวงาน" menu is hidden. The prototype's invented sample posts were removed (2026-12-23):
// a live site must not show made-up numbers or events. Add real posts here (newest first).
export type Post = {
  id: string
  kind: "roundup" | "gov" | "guide"
  title: string
  body: string
  date: string
  links?: { title: string; source: string }[]
}

export const posts: Post[] = []
