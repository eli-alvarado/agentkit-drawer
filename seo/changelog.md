# SEO changelog

## 2026-12-14: revert Godot inlink
- /agents-md-godot/: removed the contextual link to /agents-md-game-modding/ added in #85 and restored dateModified 2026-10-26, so the page is byte-identical to before #85. Scope change: Luca's PR adds the cross-links between the Godot and game-modding pages plus a packs CTA. Sitemap lastmod for /agents-md-godot/ stays 2026-12-14 because the file changed again today.

## 2026-12-14: Mod agents section, Godot inlink, Codex CLI section
- /agents-md-game-modding/: added H2 "Mod agents: set up an AI agent for game modding" before "Get the free template" (target query "mod agents", ~pos 25.5). Restates the template's own rules; no new claims. Existing Game Jam kit box untouched.
- /codex-agents-md-template/: added H2 "Codex CLI and AGENTS.md" before "How this differs from CLAUDE.md and Cursor rules" (target query "codex cli agents.md", pos 25.5). Facts checked 2026-12-14 against OpenAI's official "Custom instructions with AGENTS.md" docs (linked from github.com/openai/codex docs/agents_md.md): chain built at start (once per run; TUI once per session), global ~/.codex / CODEX_HOME override-then-AGENTS.md, project_doc_fallback_filenames, verify command, restart on stale instructions. CTA box untouched.
- Titles, meta, canonicals, H1s and URLs unchanged. TechArticle dateModified on /agents-md-game-modding/ and /codex-agents-md-template/ bumped to 2026-12-14; sitemap lastmod regenerated with scripts/sitemap-lastmod.py.


## 2026-12-07: Connect Supabase MCP to Claude Code section
- /directory/supabase-mcp/: added H2 "Connect Supabase MCP to Claude Code" (hosted `claude mcp add --scope project --transport http` command, `.mcp.json` with `type: http`, `claude /mcp` OAuth, no PAT, recommend `project_ref` + `read_only=true` and a development project). Facts re-verified 2026-12-07 against Supabase MCP docs and Anthropic's Claude Code MCP docs. Title, meta, canonical and URL unchanged. No FAQ on this page. Sitemap lastmod and TechArticle dateModified bumped to 2026-12-07. Generator (`scripts/build-directory.py`) updated so a rebuild keeps the section.


## 2026-11-30: trim /cursor-rules-nextjs-supabase/ title and meta (#81)
- /cursor-rules-nextjs-supabase/: title 64→57 and description 164→153. Same wording, primary query first, no new claims (og/twitter/JSON-LD copies updated where identical). Sitemap lastmod only.

## 2026-11-30: where-to-buy title for CTR (#80)
- /where-to-buy-cursor-rules/: Search Console, last 7 days, had 37 impressions at avg position 7.1 with 0 clicks (prev week 5 impr, pos 9.4). That is a page-1 ranking with 0% CTR. Changed `<title>`, og:title and twitter:title from "Where to buy Cursor rules - AgentKit Drawer" (43) to "Where to Buy Cursor Rules: Paid Packs vs Free Lists (2026)" (58), which leads with the query and says what the page compares (its H2s are "Free places to get Cursor rules" and "Paid packs compared"). H1, meta description (156 chars, prices unchanged), JSON-LD, body, feed and llms.txt unchanged. Sitemap lastmod bumped with scripts/sitemap-lastmod.py.

## 2026-11-23: Starter download → $9 One-File upsell, tagged (#79, non-SEO conversion change)
- Not an SEO change; logged for completeness. docs/links.js `akdNextStep` now shows one tagged DRW-00 "Buy One-File Agent Rules · $9" button in the existing post-Starter success box (`.news-up`), after the free Starter download click or email success. The Stripe link uses client_reference_id `drw-00_starter-dl` and utm_content `starter-dl`, and the buy click beacons `drw-00`/`starter-dl`. Guide/directory pages that had a kit box keep their kit link as a plain-text second line (in-page hash).
- Titles, meta, canonicals, H1s, JSON-LD, URLs and existing Stripe links unchanged. No page HTML edited, so no sitemap bump. Check: `node scripts/check-starter-upsell.mjs`.

## 2026-11-23: /directory/ SEO title, meta and MCP starter intro (#78)
- /directory/ title (and og/twitter): "Free directory of agent kits and MCP setups | AgentKit Drawer" → "Free MCP server and Cursor rules directory | AgentKit Drawer". Meta (and og/twitter/CollectionPage description): now leads with "20 hand-picked MCP servers (Supabase, Stripe, Playwright, Context7, FastMCP)…, each URL verified." CollectionPage `name` matches the title.
- Intro: new line after the first sentence linking Supabase MCP, Stripe MCP, Playwright MCP and Context7 entry pages. H1, canonical and ItemList unchanged. Generator (scripts/build-directory.py) updated so rebuilds keep it. Sitemap lastmod /directory/ 2026-11-23. docs/feed.xml still has the old directory title/summary.

## 2026-11-23: Cursor-vs-AGENTS.md section, Codex title, where-to-buy inlinks (#76)
- /agents-md-vs-claude-md-vs-cursor-rules/: H2 "Cursor rules vs AGENTS.md" (sourced from cursor.com/docs/rules) plus a contextual link to /codex-agents-md-template/. FAQ "Does Cursor use AGENTS.md?" lives only on the Codex page (#77).
- /codex-agents-md-template/: title/meta lead with "OpenAI Codex AGENTS.md"; keep #77 H2, snippet, FAQ, and FAQPage JSON-LD; H1 left as-is.
- Contextual inlinks to /where-to-buy-cursor-rules/ from /cursor-rules-for-python/, /windsurf-rules/, and /directory/awesome-cursorrules/ (builder keeps the directory sentence).

## 2026-11-16: Short answer on /stripe-webhooks-ai-agents/ (#75)
- One `.tldr` under the H1 (most-loaded guide in 7d without one). Sitemap lastmod only.

## 2026-11-15: Short answer on /agents-md-vs-claude-md-vs-cursor-rules/ (#74)
- One `.tldr` under the H1; renamed H2 "The short answer" to "Which file each tool reads". Sitemap lastmod only.

## 2026-11-14: Short answer on /cursor-rules-for-python/ (#73)
- One `.tldr` under the H1, restating facts already on the page. Sitemap lastmod only.

## 2026-11-13: Short answer on /claude-code-claude-md-template/ (#72)
- One `.tldr` under the H1 (most-visited guide outside / and /packs/ without one). Sitemap lastmod only.

## 2026-11-12: narrow-phone wrap site-wide (#71)
- CSS: wrap code H2s, long inline code at ≤360px, snippet labels, H1 overflow-wrap; directory H1 `<wbr>` after `/`. No copy/title/meta changes.

## 2026-11-11: 390px wrap on 4 guides (#70)
- `<wbr>` in long inline code on /stripe-webhooks-ai-agents/, /claude-code-hooks-examples/, /claude-code-stop-hook-tests/, /fastapi-agents-md-cursor-rules/. Visible text unchanged.

## 2026-11-10: Short answer on /claude-code-subagents-hooks-guide/ (#69)
- One `.tldr` under the H1; `<wbr>` in two code H2s to stop 390px sideways scroll. Sitemap lastmod only.

## 2026-11-09: /directory/supabase-mcp/ setup + guardrails
- Expanded the Supabase MCP directory page with a Short answer, a copyable `.cursor/mcp.json` (read-only, `project_ref`), Cursor and Claude Code setup from official docs, and a guardrails section (read-only, project scope, production, feature groups). Title and meta unchanged.
- Contextual inlinks from /supabase-nextjs-agent-kit/ and /cursor-rules-nextjs-supabase/. Sitemap lastmod bumped for those three pages.

## 2026-11-09: /packs/ CLS, sitemap lastmod, title trims (this PR)
- /packs/ CLS: the remaining shift (local Lighthouse mobile 0.147 on `section#drawers > div.snip`, 3 of 3 runs against the live site) came from the **Archivo** swap, not JetBrains Mono: delaying only JetBrains Mono gave CLS 0, delaying only Archivo gave 0.147. In the fallback the "Short answer" paragraph wraps to 9 lines instead of 8 (+27.7 px), so the snippet box below moves up when Archivo arrives. Fallback width vs Archivo varies by text (-1% to +2%), so size-adjust can't fix every rewrap. Archivo now uses `font-display: optional` (preloaded on every page, so it normally renders on first paint; if it's late the fallback stays and nothing shifts). Re-inlined into / and /packs/. Local Lighthouse /packs/ with fonts delayed 500 ms: CLS 0.147 → 0.001, perf 92 → 98 (3 runs each).
- Titles/descriptions: /codex-agents-md-template/ title 68→52 and description 169→157; /windsurf-rules/ title 67→61; /agents-md-game-modding/ description 167→156. Same wording, primary query first, no new claims (og/twitter/JSON-LD copies updated where identical).
- Sitemap: lastmod regenerated from git dates for 46 of 48 URLs (stale since PRs from Oct 22 on edited pages without bumping it; e.g. / and /packs/ said 2026-10-26). New `scripts/sitemap-lastmod.py` (rewrite, or `--check`) and `.github/workflows/sitemap.yml` running the check on every PR and push to main.

## 2026-11-09: Short answer on /supabase-rls-ai-agents/ (#65)
- One answer-first `.tldr` paragraph under the H1. No title, meta or URL change. (Also #66 the same day: Game Jam Kit shortcut on /agents-md-godot/, conversion only.)

## 2026-11-08: Short answer on /codex-agents-md-template/ (#64)
- One `.tldr` paragraph under the H1 (most-visited content page with /agents-md-godot/). No title, meta or URL change.

## 2026-11-07: homepage Short answer + where-to-buy link (#63)
- `.tldr` on / after the hero; contextual link to /where-to-buy-cursor-rules/; removed unused LAUNCH CSS/JS. No title, meta or URL change.

## 2026-11-06: new guide /where-to-buy-cursor-rules/ (#62) and answer-first blocks (#61)
- #62: comparison of free sources and paid packs (AI-search fix 3). Title "Where to buy Cursor rules - AgentKit Drawer" (43), description 156. Sitemap, /guides/, feed, llms.txt, llms-full.txt; inlinks from /packs/ and /cursor-rules-nextjs-supabase/. Indexing requested 2026-11-06 and 2026-11-09 (unknown to Google on both dates).
- #61: Short answer + copyable snippet under the H1 on /cursor-rules-nextjs-supabase/ (duplicate lower snippet removed) and /claude-code-hooks-examples/.

## 2026-11-04: answer-first summaries (#59)
- Short answer + copyable snippet under the H1 on /agents-md-godot/, /packs/ and /supabase-nextjs-agent-kit/ (AI-visibility fix 1). This /packs/ snippet box is the `div.snip` that later showed the font-swap shift.

## 2026-11-02: CLS fixes on / and /packs/ (#48, #50)
- #48: header height no longer depends on the webfont below 440px (CLS on / was 0.199 in 2 of 3 local runs).
- #50: metric-matched Archivo fallback `@font-face` (`size-adjust`, Arial/Liberation Sans and Roboto). Audit 2026-11-09: / CLS 0 in 3 of 3 runs; /packs/ 0.367 → 0.147 (fixed in the 2026-11-09 entry above).

## 2026-10-22: post-#29 anchor audit (/packs/)
- Grepped the whole repo (guides, directory pages + scripts/build-directory.py, llms.txt, llms-full.txt, feed, JSON-LD) for links to the removed homepage anchors /#drw-01..05, /#bundle, /#drawers: none left; all point to /packs/#... Only a code comment in drawers.js still said /#drw-04; updated.
- /packs/ live: 200, self-canonical, unique title ("All AgentKit Drawer packs: AGENTS.md, Cursor rules and Claude Code kits") and meta, listed in sitemap.xml.

## 2026-10-20: week-one foundations (branch seo/2026-10-20-foundations)
- Shortened titles on 6 guides (subagents/hooks 91→58, FastAPI 89→45, CLAUDE.md 75→53, game modding, Godot, system prompts) and descriptions on 3 to ~145-157 chars.
- Added WebSite JSON-LD on home.
- Added /contact/ page, linked from every footer, added to sitemap.

## 2026-10-21
- New /directory/ of 20 hand-picked third-party kits (Cursor rules, AGENTS.md/CLAUDE.md, Claude Code plugins, MCP). Unique titles, self-canonicals, ~300-word pages. Data in docs/directory/entries.json. Added to sitemap, feed, llms.txt. Featured slots noted as coming. No invented stats. Existing guide URLs and titles unchanged.
- Four new guides: /supabase-rls-ai-agents/, /stripe-webhooks-ai-agents/, /fastapi-async-blocking-ai-agents/, /claude-code-stop-hook-tests/. Wired sitemap, feed.xml, /guides/, llms.txt, home cards. Stop-hook page is a tests-gate deep dive (distinct title/H1/meta from /claude-code-hooks-examples/); the examples page links to it instead of expanding.
- New guide /claude-code-hooks-examples/ (target: "claude code hooks examples"). 7 hooks verified against code.claude.com/docs/en/hooks-guide. Inbound links from the subagents guide, CLAUDE.md page, home and /guides/.
- Extended /claude-code-claude-md-template/ with a "CLAUDE.md examples" section (target: "claude.md examples"); retitled "CLAUDE.md examples and template for Claude Code (2026)". Verified against code.claude.com/docs/en/memory.
- Fixed subagents guide: "Exit 0 allows" was inaccurate (exit 0 = no decision, normal permission flow applies), body + FAQ JSON-LD.
- Wired sitemap, llms.txt, feed.xml. No price, claim or checkout changes.
- 2026-10-21 (Woody, PR #26 review): /directory/ launch with 20 entries. Checked: 5-word shingle overlap max Jaccard 0.078, 330+ unique shingles per page, unique titles (≤58 chars) and metas (≤152), self-canonicals, one H1, BreadcrumbList+TechArticle JSON-LD, all 20 outbound URLs 200 with rel=noopener, no ratings/star counts, prices match homepage. Added contextual links: 17 entries → closest guide, 4 guides → matching entry.
- 2026-10-26 (Luca, daily ops): added CollectionPage + ItemList + BreadcrumbList JSON-LD to /directory/ (20 entries, generated in scripts/build-directory.py) and /guides/ (16 guides). Head-only change; no title, meta description, canonical, URL or sitemap changes.

## 2026-10-26: home + /packs/ LCP, shorter titles, Godot FAQ
- Home and /packs/: inlined fonts.css and style.css (marked `<style data-inline=…>`) to remove two render-blocking requests; audit LCP was 2.3 s (PSI mobile) / 2.6 s (local LH), LCP element the hero text. After editing style.css or fonts.css run `python3 scripts/inline-critical-css.py`.
- Titles shortened: /agents-md-vs-claude-md-vs-cursor-rules/ 76→58, /supabase-nextjs-agent-kit/ 71→56, /packs/ 71→64 (no price text touched).
- /agents-md-godot/: 5-question FAQ (visible + FAQPage JSON-LD) citing Godot docs (VCS, upgrading to 4, TSCN) and Claude Code memory docs; dateModified 2026-10-26.
- sitemap lastmod bumped for the 5 changed pages.
