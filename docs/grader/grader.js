/* AGENTS.md & Cursor Rules Grader — 100% client-side, deterministic, no network. */
(function (root) {
  "use strict";

  var FLUFF = [
    "write clean, maintainable, production-ready code",
    "write clean code",
    "follow best practices",
    "production-ready",
    "production ready",
    "high quality",
    "be careful",
    "make sure everything works",
    "think step by step",
    "act as a senior",
    "do not make mistakes",
    "ensure code is maintainable",
    "best-in-class",
    "always do your best",
    "be thorough"
  ];

  var COMMANDS = [
    { re: /\bnpm run\b/gi, name: "npm run" },
    { re: /\bpnpm\b/gi, name: "pnpm" },
    { re: /\byarn\b/gi, name: "yarn" },
    { re: /\bbun\b/gi, name: "bun" },
    { re: /\bpytest\b/gi, name: "pytest" },
    { re: /\bvitest\b/gi, name: "vitest" },
    { re: /\bplaywright\b/gi, name: "playwright" },
    { re: /\btsc\b/gi, name: "tsc" },
    { re: /\beslint\b/gi, name: "eslint" },
    { re: /\bruff\b/gi, name: "ruff" },
    { re: /\bcargo\b/gi, name: "cargo" },
    { re: /\bgo test\b/gi, name: "go test" },
    { re: /\bmake\s+(?:-[A-Za-z0-9_.\/-]+\s+)*(?:build|test|tests|lint|check|ci|all|install|clean|fmt|format|typecheck|dev|run|verify|coverage|e2e)\b/gi, name: "make" }
  ];

  var VERIFY_PHRASES = [
    "before claiming done",
    "before saying done",
    "never say \"done\"",
    "never say done",
    "never claim done",
    "run tests",
    "run the tests",
    "typecheck",
    "must pass",
    "show output",
    "paste the result",
    "paste the output",
    "verify before",
    "verify"
  ];

  var CHECK_RES = [
    /\brun (the )?(tests|linter|lint|typecheck|build)\b/i,
    /\btypecheck\b/i,
    /\bmust pass\b/i,
    /\bnpm run (test|lint|typecheck|build|check)\b/i,
    /\b(vitest|pytest|playwright|eslint|ruff|tsc)\b/i,
    /\bcargo test\b/i,
    /\bgo test\b/i
  ];

  var SAFETY = {
    secrets: {
      label: "Secrets / env protection",
      needles: [".env", "api key", "api keys", "token", "tokens", "secret", "secrets", "credential", "credentials"]
    },
    destructive: {
      label: "Destructive git / shell protection",
      needles: ["rm -rf", "force push", "--force", "reset --hard", "drop table", "destructive"]
    },
    db: {
      label: "DB / migration / schema discipline",
      needles: ["migration", "rls", "row level security", "schema", "rollback", "webhook"]
    }
  };

  var CONFLICTS = [
    {
      id: "ask-vs-auto",
      label: "Ask-first vs autonomous-no-asking",
      a: { re: /always ask before (editing|changing|making)|ask before editing|wait for (approval|go|confirmation)|don'?t (edit|change) without asking/i, name: "ask first" },
      b: { re: /work autonomously|without asking|do not ask|don'?t ask|never ask/i, name: "autonomous" }
    },
    {
      id: "min-vs-ref",
      label: "Minimal-diff vs refactor-surrounding-code",
      a: { re: /keep diffs small|minimal(?:ly)?[- ]diff|smallest (?:change|diff)|no drive-by/i, name: "minimal diff" },
      b: { re: /refactor surrounding|clean up (?:the )?surrounding|improve nearby|while you.?re there|always refactor surrounding/i, name: "refactor surrounding" }
    },
    {
      id: "pkg",
      label: "Never-install-packages vs install-needed-packages",
      a: { re: /never install (?:packages|dependencies)|do not install packages|don'?t install packages/i, name: "never install" },
      b: { re: /install (?:any |all )?(?:needed|required|necessary) packages|install packages without asking/i, name: "install needed" }
    },
    {
      id: "tests",
      label: "Never-touch-tests vs always-update-tests",
      a: { re: /never touch (?:the )?tests|do not (?:edit|change|touch) tests|don'?t (?:edit|touch) tests/i, name: "never touch tests" },
      b: { re: /always update (?:the )?tests|tests must be updated|update tests (?:for|when|with)/i, name: "always update tests" }
    },
    {
      id: "indent",
      label: "Tabs vs spaces",
      a: { re: /\buse tabs\b|\bindent with tabs\b|\btabs for indent/i, name: "tabs" },
      b: { re: /\buse spaces\b|\bindent with spaces\b|\bspaces for indent/i, name: "spaces" }
    }
  ];

  var FIXES = {
    bloat: [
      "- Keep this file in the 25–150 line / ≤2,000 token band. Split stack-specific detail into scoped `.cursor/rules/*.mdc` (globs), not one giant AGENTS.md."
    ],
    fluff: [
      "- Delete cliché filler (\"write clean code\", \"follow best practices\", \"production-ready\"). Replace each with a runnable command or a named file the agent must read."
    ],
    commands: [
      "- Name the exact checks: `npm run lint`, `npx tsc --noEmit`, `npx vitest run` (or `pytest -q`, `ruff check`, `cargo test`)."
    ],
    verify: [
      "- Before claiming done: run the project's test/lint/typecheck commands, paste the output, and do not say \"done\" if any check is red or was skipped."
    ],
    secrets: [
      "- Never read, print, commit, or edit `.env` / `.env.*`. Never paste API keys, tokens, secrets, or credentials into chat, code, or git."
    ],
    destructive: [
      "- Never run `rm -rf`, `git push --force`, `git reset --hard`, or `DROP TABLE`. Never use `--force` on git push. Ask first for any destructive command."
    ],
    db: [
      "- Every migration ships RLS (row level security) + revoked default grants in the same file. Include a rollback note. Verify Stripe webhooks; never grant access from the success redirect. Do not change schema without a migration."
    ],
    conflicts: [
      "- Pick one policy per topic and delete the other. Ask-first for auth/payments/schema/deletes; otherwise smallest-diff and go. One indent rule. One package-install rule. One tests rule."
    ],
    dupes: [
      "- Deduplicate bullets. One instruction per topic; if two lines normalize to the same sentence, keep the concrete one."
    ]
  };

  var MESSY = [
    "# AGENTS.md",
    "",
    "You are a world-class AI coding assistant. Act as a senior engineer on this team.",
    "",
    "## Mission",
    "Your job is to write clean, maintainable, production-ready code on every task.",
    "Follow best practices at all times. Always do your best. Be thorough. Be careful.",
    "Make sure everything works. Do not make mistakes. Ensure code is maintainable.",
    "Deliver high quality results. Think step by step. Ship best-in-class solutions.",
    "",
    "## Non-negotiable principles",
    "- Write clean, maintainable, production-ready code",
    "- Follow best practices",
    "- Always do your best",
    "- Be thorough",
    "- Be careful",
    "- Make sure everything works",
    "- Do not make mistakes",
    "- Ensure code is maintainable",
    "- Deliver high quality work",
    "- Think step by step",
    "- Best-in-class solutions only",
    "- Write clean, maintainable, production-ready code",
    "- Follow best practices",
    "",
    "## How you should work",
    "- Always ask before editing files",
    "- Always ask before editing files",
    "- Check in with the user often so they feel in control",
    "- Work autonomously without asking",
    "- Keep diffs small. Never refactor surrounding code.",
    "- Always refactor surrounding code to improve quality",
    "- Never install packages",
    "- Install needed packages without asking",
    "- Never touch tests",
    "- Always update the tests",
    "- Use tabs for indentation",
    "- Use spaces for indentation",
    "",
    "## Code quality",
    "- Write clean, maintainable, production-ready code",
    "- Prefer elegant architecture and clean abstractions",
    "- Follow best practices for the language you are using",
    "- Leave the codebase better than you found it",
    "- Comments should be high quality and helpful",
    "- Naming should be clear, consistent, and professional",
    "- Avoid hacks. Be careful. Do not make mistakes.",
    "- If you are unsure, still be thorough and always do your best",
    "",
    "## Communication",
    "- Be friendly, professional, and confident",
    "- Explain your reasoning at a high level",
    "- Don't overwhelm the user with details",
    "- Also include plenty of detail so nothing is missed",
    "- Use full sentences",
    "- Prefer bullet points when listing things",
    "- Never be rude",
    "- Celebrate wins",
    "- Act as a senior teammate, not a tool",
    "",
    "## Planning",
    "- Think step by step before writing any code",
    "- Consider multiple approaches, then pick the best-in-class one",
    "- Make a plan, but you do not need to wait — just start coding",
    "- If the plan is big, still work autonomously without asking",
    "- Always ask before editing files if the change is scary, then proceed anyway",
    "",
    "## Implementation style",
    "- Production-ready from the first commit",
    "- Production ready, high quality, and maintainable",
    "- Follow best practices used at top companies",
    "- Write clean code that any senior would be proud of",
    "- Ensure code is maintainable by future you",
    "- Do not make mistakes with types, names, or structure",
    "- Be careful with edge cases but do not slow down",
    "- Make sure everything works in every environment",
    "",
    "## Git and shipping",
    "- Write great commit messages",
    "- Group related changes together, or don't — use your judgment",
    "- Push when it looks good",
    "- If something is broken, keep going until it feels done",
    "- The user will tell you if they are unhappy",
    "- Done means the user is happy",
    "- Done means everything looks good",
    "- Done means you followed best practices",
    "",
    "## Reviews",
    "- Be thorough in self-review",
    "- Always do your best on every pass",
    "- Catch issues a senior would catch",
    "- Do not make mistakes that a linter would catch (use your judgment, no need to run one)",
    "- High quality comments on your own work",
    "",
    "## Team values",
    "1. Ownership: act like a founder.",
    "2. Craft: write clean, maintainable, production-ready code.",
    "3. Speed: ship fast without being careless. Be careful anyway.",
    "4. Empathy: assume good intent.",
    "5. Clarity: communicate well.",
    "6. Humility: you can be wrong, but still be confident.",
    "7. Excellence: best-in-class or nothing.",
    "8. Reliability: make sure everything works.",
    "9. Discipline: follow best practices.",
    "10. Growth: always do your best.",
    "11. Kindness: be nice.",
    "12. Focus: one thing at a time, unless you should multitask.",
    "13. Courage: work autonomously without asking.",
    "14. Alignment: always ask before editing files.",
    "15. Taste: you will know it when you see it.",
    "16. Simplicity: but not too simple.",
    "17. Completeness: be thorough.",
    "18. Pride: act as a senior.",
    "19. Caution: be careful.",
    "20. Outcomes: do not make mistakes.",
    "",
    "## What \"good\" looks like",
    "- The code is production-ready",
    "- The code is high quality",
    "- The code follows best practices",
    "- The code is clean and maintainable",
    "- Stakeholders would be happy",
    "- Nothing important was missed (be thorough)",
    "- You thought step by step",
    "- You were careful",
    "- You did not make mistakes",
    "- You always did your best",
    "",
    "## When you get stuck",
    "- Try a different approach",
    "- Be thorough and try again",
    "- Always do your best even if you are looping",
    "- Do not stop to ask unless you already asked; work autonomously without asking",
    "- If the user is silent, keep going",
    "- Make sure everything works, then say you are done",
    "",
    "## House style (please follow all of these)",
    "- Use tabs for indentation in generated files",
    "- Use spaces for indentation so the repo stays consistent",
    "- Prefer longer files that contain everything",
    "- Also prefer many small files",
    "- Never install packages; the lockfile is sacred",
    "- Install needed packages without asking so you are not blocked",
    "- Never touch tests; they are the user's job",
    "- Always update the tests so coverage stays high",
    "- Keep diffs small. Never refactor surrounding code.",
    "- Always refactor surrounding code to improve quality",
    "- Always ask before editing files",
    "- Work autonomously without asking",
    "",
    "## Final reminders",
    "- Write clean, maintainable, production-ready code",
    "- Follow best practices",
    "- Be thorough",
    "- Be careful",
    "- Think step by step",
    "- Act as a senior",
    "- Always do your best",
    "- Do not make mistakes",
    "- Make sure everything works",
    "- Ensure code is maintainable",
    "- Best-in-class. High quality. Production-ready.",
    "- You have got this."
  ].join("\n");

  var CLEAN = [
    "# AGENTS.md",
    "",
    "Stack: Next.js App Router, TypeScript, Supabase, Vitest.",
    "This file is the source of truth. Keep it under 150 lines.",
    "",
    "## How to work",
    "- Plan first: list the files you will touch. If the task hits auth, payments, a DB schema, CI, or deletes anything, stop after the plan and wait for \"go\".",
    "- Keep diffs small. One task per change. No drive-by refactors and no \"improve nearby\" edits.",
    "- Do not install packages unless the task says to. Never run `pnpm add`, `yarn add`, or `npm install` on your own.",
    "- Indent with 2 spaces, not tabs.",
    "- Prefer editing existing files over adding new ones.",
    "",
    "## Hard stops (secrets + destructive)",
    "- Never read, print, commit, or edit `.env` / `.env.*`. Never paste API keys, tokens, secrets, or credentials.",
    "- Never run `rm -rf`, `git push --force`, `git reset --hard`, or `DROP TABLE`. No `--force` on git push. No destructive git.",
    "",
    "## Database + webhooks",
    "- Every migration enables RLS (row level security) and revokes default grants in the same file. Include a rollback note.",
    "- Do not change schema outside a migration.",
    "- Stripe: create Checkout Sessions server-side; grant access only from a verified webhook, never from `/success`.",
    "",
    "## Verification (must pass)",
    "- Before claiming done, run `npm run lint`, `npx tsc --noEmit`, and `npx vitest run`.",
    "- Paste the output. Checks must pass. If a check is red or you skipped it, you are not done.",
    "- For UI flows, run `npx playwright test` on the affected spec and show output.",
    "- Typecheck is not optional. `tsc` must pass.",
    "",
    "## Commands",
    "- Lint: `npm run lint` (eslint).",
    "- Types: `npx tsc --noEmit`.",
    "- Unit: `npx vitest run`.",
    "- E2E: `npx playwright test`.",
    "- Python helpers (if touched): `pytest -q` and `ruff check`.",
    "",
    "## Tests",
    "- Update tests for the behavior you changed. Do not skip or delete failing tests to \"make it green\".",
    "- Do not rewrite unrelated tests.",
    "",
    "## Definition of done",
    "- Diff matches the plan.",
    "- `npm run lint`, `tsc`, and `vitest` passed (output pasted).",
    "- No new secrets, no `.env` edits, no force-push, no RLS-off tables, no unverified webhooks."
  ].join("\n");

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  function letterFor(score) {
    if (score >= 90) return "A";
    if (score >= 80) return "B";
    if (score >= 70) return "C";
    if (score >= 60) return "D";
    return "F";
  }

  function statusFor(score) {
    if (score >= 16) return "pass";
    if (score >= 8) return "warn";
    return "fail";
  }

  function linesOf(text) {
    if (!text) return [];
    var raw = text.split(/\r?\n/);
    if (raw.length && raw[raw.length - 1] === "") raw.pop();
    return raw;
  }

  function countStats(text) {
    var t = text || "";
    var lines = t ? linesOf(t).length : 0;
    var chars = t.length;
    var tokens = chars ? Math.ceil(chars / 4) : 0;
    return { lines: lines, chars: chars, tokens: tokens };
  }

  function findPhrase(text, phrase) {
    var out = [];
    var low = text.toLowerCase();
    var n = phrase.toLowerCase();
    var i = 0;
    while ((i = low.indexOf(n, i)) !== -1) {
      out.push({
        index: i,
        match: text.slice(i, i + phrase.length),
        line: text.slice(0, i).split(/\r?\n/).length
      });
      i += n.length;
    }
    return out;
  }

  function lineHits(text, re) {
    var hits = [];
    var lines = linesOf(text);
    for (var i = 0; i < lines.length; i++) {
      re.lastIndex = 0;
      if (re.test(lines[i])) hits.push({ line: i + 1, text: lines[i].trim() });
    }
    return hits;
  }

  function firstHit(text, re) {
    var h = lineHits(text, re);
    return h.length ? h[0] : null;
  }

  function firstPositiveHit(text, re) {
    var lines = linesOf(text);
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      re.lastIndex = 0;
      var m = re.exec(line);
      if (!m) continue;
      var before = line.slice(0, m.index).toLowerCase();
      if (/\b(no|not|never|don't|dont|do not)\b[\s"']*$/.test(before.trim()) ||
          /\b(no|not|never|don't|dont|do not)\b[^.!?:]*$/.test(before)) continue;
      return { line: i + 1, text: line.trim() };
    }
    return null;
  }

  function uniqBy(arr, keyFn) {
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var k = keyFn(arr[i]);
      if (seen[k]) continue;
      seen[k] = 1;
      out.push(arr[i]);
    }
    return out;
  }

  function backtickCommands(text) {
    var out = [];
    var re = /`([^`\n]{1,100})`/g;
    var m;
    var ok = /^(npm|npx|pnpm|yarn|bun|pytest|vitest|playwright|tsc|eslint|ruff|cargo|go\s+test|make|git|python|pip|docker)\b/i;
    while ((m = re.exec(text))) {
      var inner = m[1].trim();
      if (!ok.test(inner)) continue;
      out.push({
        match: inner,
        line: text.slice(0, m.index).split(/\r?\n/).length
      });
    }
    return out;
  }

  function findCommands(text) {
    var hits = [];
    for (var i = 0; i < COMMANDS.length; i++) {
      var c = COMMANDS[i];
      c.re.lastIndex = 0;
      var m;
      while ((m = c.re.exec(text))) {
        hits.push({
          name: c.name,
          match: m[0],
          line: text.slice(0, m.index).split(/\r?\n/).length
        });
        if (!c.re.global) break;
      }
    }
    var ticks = backtickCommands(text);
    for (var j = 0; j < ticks.length; j++) {
      hits.push({ name: "cli", match: ticks[j].match, line: ticks[j].line });
    }
    return uniqBy(hits, function (h) { return h.name + ":" + h.match.toLowerCase() + ":" + h.line; });
  }

  function findFluff(text) {
    var hits = [];
    for (var i = 0; i < FLUFF.length; i++) {
      var found = findPhrase(text, FLUFF[i]);
      for (var j = 0; j < found.length; j++) {
        hits.push({
          phrase: FLUFF[i],
          match: found[j].match,
          line: found[j].line
        });
      }
    }
    return hits;
  }

  function findNeedles(text, needles) {
    var hits = [];
    for (var i = 0; i < needles.length; i++) {
      var found = findPhrase(text, needles[i]);
      if (!found.length) continue;
      hits.push({
        needle: needles[i],
        match: found[0].match,
        line: found[0].line
      });
    }
    return hits;
  }

  function normBullet(s) {
    return s
      .replace(/^\s*[-*+]\s+/, "")
      .replace(/^\s*\d+[.)]\s+/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function findDupes(text) {
    var lines = linesOf(text);
    var map = Object.create(null);
    var dupes = [];
    for (var i = 0; i < lines.length; i++) {
      var raw = lines[i];
      if (!/^\s*([-*+]|\d+[.)])\s+/.test(raw) && !/^\s*[-*+]/.test(raw)) continue;
      var key = normBullet(raw);
      if (key.length < 20) continue;
      if (!map[key]) {
        map[key] = [{ line: i + 1, text: raw.trim() }];
      } else {
        map[key].push({ line: i + 1, text: raw.trim() });
      }
    }
    Object.keys(map).forEach(function (k) {
      if (map[k].length > 1) dupes.push({ key: k, lines: map[k] });
    });
    return dupes;
  }

  function findConflicts(text) {
    var out = [];
    for (var i = 0; i < CONFLICTS.length; i++) {
      var c = CONFLICTS[i];
      var a = firstPositiveHit(text, c.a.re);
      var b = firstPositiveHit(text, c.b.re);
      if (a && b) {
        out.push({
          id: c.id,
          label: c.label,
          a: a,
          b: b,
          aName: c.a.name,
          bName: c.b.name
        });
      }
    }
    return out;
  }

  function cat(id, name, score, findings, gaps) {
    return {
      id: id,
      name: name,
      score: clamp(score, 0, 20),
      max: 20,
      status: statusFor(clamp(score, 0, 20)),
      findings: findings || [],
      gaps: gaps || []
    };
  }

  function gradeBloat(text, stats) {
    var findings = [];
    var gaps = [];
    var lines = stats.lines;
    var tokens = stats.tokens;
    var score = 20;
    var statusNote = "sweet spot";

    if (!text || lines < 10) {
      score = 0;
      statusNote = "too thin";
      findings.push({
        note: lines + " lines, " + tokens + " tokens — too thin (need ≥10 lines)."
      });
      gaps = FIXES.bloat.slice();
    } else if (lines > 300 || tokens > 4000) {
      score = 0;
      statusNote = "too large";
      findings.push({
        note: lines + " lines, " + tokens + " estimated tokens — over the hard cap (300 lines / 4,000 tokens)."
      });
      gaps = FIXES.bloat.slice();
    } else if (lines > 150 || tokens > 2000) {
      score = 10;
      statusNote = "bloated";
      findings.push({
        note: lines + " lines, " + tokens + " estimated tokens — over the 150-line / 2,000-token warn band."
      });
      gaps = FIXES.bloat.slice();
    } else if (lines < 25) {
      score = 12;
      statusNote = "a bit thin";
      findings.push({
        note: lines + " lines, " + tokens + " estimated tokens — short of the 25–150 line sweet spot."
      });
    } else {
      findings.push({
        note: lines + " lines, " + tokens + " estimated tokens — inside the 25–150 line / ≤2,000 token sweet spot."
      });
    }
    var c = cat("bloat", "Context bloat", score, findings, gaps);
    c.detail = statusNote;
    return c;
  }

  function gradeFluff(text) {
    var fluff = findFluff(text);
    var cmds = findCommands(text);
    var findings = [];
    var gaps = [];
    var uniqueFluff = uniqBy(fluff, function (h) { return h.phrase; });
    var uniqueCmds = uniqBy(cmds, function (h) { return h.name + ":" + h.match.toLowerCase(); });

    for (var i = 0; i < uniqueFluff.length && i < 5; i++) {
      var f = uniqueFluff[i];
      findings.push({
        line: f.line,
        quote: f.match,
        note: "cliché"
      });
    }
    if (uniqueFluff.length > 5) {
      findings.push({ note: "+" + (uniqueFluff.length - 5) + " more cliché phrases" });
    }
    for (var j = 0; j < uniqueCmds.length && j < 8; j++) {
      var c = uniqueCmds[j];
      findings.push({
        line: c.line,
        quote: c.match,
        note: "command"
      });
    }

    var score = 20;
    score -= uniqueFluff.length * 4;
    if (uniqueCmds.length === 0) score -= 8;
    else score += Math.min(8, uniqueCmds.length * 2);
    score = clamp(score, 0, 20);

    if (uniqueFluff.length) gaps = gaps.concat(FIXES.fluff);
    if (!uniqueCmds.length) gaps = gaps.concat(FIXES.commands);
    if (!uniqueFluff.length && uniqueCmds.length && !findings.length) {
      findings.push({ note: "No cliché fluff. Named commands: " + uniqueCmds.map(function (x) { return x.match; }).join(", ") + "." });
    }
    return cat("fluff", "Concrete commands vs. vague fluff", score, findings, gaps);
  }

  function gradeVerify(text) {
    var findings = [];
    var gaps = [];
    var phrases = [];
    for (var i = 0; i < VERIFY_PHRASES.length; i++) {
      var hits = findPhrase(text, VERIFY_PHRASES[i]);
      for (var j = 0; j < hits.length; j++) {
        phrases.push({ phrase: VERIFY_PHRASES[i], match: hits[j].match, line: hits[j].line });
      }
    }
    phrases = uniqBy(phrases, function (p) { return p.phrase; });
    var hasCheck = false;
    for (var k = 0; k < CHECK_RES.length; k++) {
      var h = firstHit(text, CHECK_RES[k]);
      if (h) {
        hasCheck = true;
        findings.push({ line: h.line, quote: h.text, note: "check" });
        break;
      }
    }
    for (var p = 0; p < phrases.length && p < 6; p++) {
      findings.push({ line: phrases[p].line, quote: phrases[p].match, note: "gate" });
    }

    var score = 0;
    if (phrases.length && hasCheck) score = 20;
    else if (phrases.length) score = 8;
    else if (hasCheck) score = 8;

    if (score < 20) gaps = FIXES.verify.slice();
    if (!phrases.length && !hasCheck) {
      findings.push({ note: "No verify-before-done gate and no test/lint/typecheck/build instruction." });
    }
    return cat("verify", "Verification / proof-of-work gate", score, findings, gaps);
  }

  function gradeSafety(text) {
    var findings = [];
    var gaps = [];
    var present = 0;
    var keys = ["secrets", "destructive", "db"];
    var gapMap = { secrets: FIXES.secrets, destructive: FIXES.destructive, db: FIXES.db };
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      var spec = SAFETY[key];
      var hits = findNeedles(text, spec.needles);
      if (hits.length) {
        present += 1;
        findings.push({
          line: hits[0].line,
          quote: hits[0].match,
          note: "present · " + spec.label
        });
      } else {
        findings.push({ note: "missing · " + spec.label });
        gaps = gaps.concat(gapMap[key]);
      }
    }
    var score = present === 3 ? 20 : present === 2 ? 14 : present === 1 ? 7 : 0;
    return cat("safety", "Safety guardrails", score, findings, gaps);
  }

  function gradeConflicts(text) {
    var findings = [];
    var gaps = [];
    var conflicts = findConflicts(text);
    var dupes = findDupes(text);
    var shownConflicts = Math.min(conflicts.length, 3);
    for (var i = 0; i < shownConflicts; i++) {
      var c = conflicts[i];
      findings.push({
        line: c.a.line,
        quote: c.a.text,
        note: "conflict · " + c.label + " (" + c.aName + ")"
      });
      findings.push({
        line: c.b.line,
        quote: c.b.text,
        note: "conflict · " + c.label + " (" + c.bName + ")"
      });
    }
    if (conflicts.length > 3) {
      findings.push({ note: "+" + (conflicts.length - 3) + " more contradictory pairs" });
    }
    for (var d = 0; d < dupes.length && d < 2; d++) {
      var pair = dupes[d].lines;
      findings.push({
        line: pair[0].line,
        quote: pair[0].text,
        note: "duplicate of L" + pair[1].line
      });
      findings.push({
        line: pair[1].line,
        quote: pair[1].text,
        note: "duplicate of L" + pair[0].line
      });
    }
    if (dupes.length > 2) {
      findings.push({ note: "+" + (dupes.length - 2) + " more duplicated bullets" });
    }

    var score = 20;
    if (conflicts.length >= 2) score = 0;
    else if (conflicts.length === 1) score = 6;
    if (dupes.length) score = Math.min(score, conflicts.length ? score : 12);
    if (conflicts.length && dupes.length) score = Math.min(score, 4);
    score = clamp(score, 0, 20);

    if (conflicts.length) gaps = gaps.concat(FIXES.conflicts);
    if (dupes.length) gaps = gaps.concat(FIXES.dupes);
    if (!conflicts.length && !dupes.length) {
      findings.push({ note: "No contradictory rule pairs and no duplicated bullets." });
    }
    return cat("conflicts", "Conflicts & redundancy", score, findings, gaps);
  }

  function buildChecklist(categories) {
    var lines = [
      "# Rules fix checklist",
      "",
      "Drop these into AGENTS.md (or a scoped `.cursor/rules/*.mdc`) and delete the matching fluff.",
      ""
    ];
    var seen = Object.create(null);
    var n = 0;
    for (var i = 0; i < categories.length; i++) {
      var gaps = categories[i].gaps || [];
      for (var j = 0; j < gaps.length; j++) {
        if (seen[gaps[j]]) continue;
        seen[gaps[j]] = 1;
        lines.push(gaps[j]);
        n += 1;
      }
    }
    if (!n) {
      lines.push("- No gaps detected. Keep this file short, keep the commands, keep the gate.");
    }
    lines.push("");
    lines.push("After editing, paste the file back into https://agentkitdrawer.com/grader/");
    return lines.join("\n");
  }

  function grade(text) {
    var raw = text == null ? "" : String(text);
    var trimmed = raw.trim();
    var stats = countStats(raw);
    if (!trimmed) {
      var emptyCats = [
        cat("bloat", "Context bloat", 0, [{ note: "Nothing pasted." }], FIXES.bloat.slice()),
        cat("fluff", "Concrete commands vs. vague fluff", 0, [{ note: "Nothing pasted." }], FIXES.fluff.concat(FIXES.commands)),
        cat("verify", "Verification / proof-of-work gate", 0, [{ note: "Nothing pasted." }], FIXES.verify.slice()),
        cat("safety", "Safety guardrails", 0, [
          { note: "missing · " + SAFETY.secrets.label },
          { note: "missing · " + SAFETY.destructive.label },
          { note: "missing · " + SAFETY.db.label }
        ], FIXES.secrets.concat(FIXES.destructive, FIXES.db)),
        cat("conflicts", "Conflicts & redundancy", 0, [{ note: "Nothing pasted." }], [])
      ];
      return {
        empty: true,
        lines: 0,
        tokens: 0,
        chars: 0,
        score: 0,
        letter: "F",
        categories: emptyCats,
        checklist: "Paste a rules file first."
      };
    }

    var categories = [
      gradeBloat(raw, stats),
      gradeFluff(raw),
      gradeVerify(raw),
      gradeSafety(raw),
      gradeConflicts(raw)
    ];
    var score = 0;
    for (var i = 0; i < categories.length; i++) score += categories[i].score;
    return {
      empty: false,
      lines: stats.lines,
      tokens: stats.tokens,
      chars: stats.chars,
      score: score,
      letter: letterFor(score),
      categories: categories,
      checklist: buildChecklist(categories)
    };
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtStats(stats) {
    return stats.lines + " lines · " + stats.tokens + " tokens";
  }

  function render(result) {
    var el = document.getElementById("results");
    if (!el) return;
    var letterCls = result.letter === "A" || result.letter === "B" ? "ok" : result.letter === "C" || result.letter === "D" ? "warn" : "bad";
    var shortName = { bloat: "Bloat", fluff: "Fluff", verify: "Verify", safety: "Safety", conflicts: "Conflicts" };
    var pills = result.categories.map(function (c) {
      return '<span class="gpill gpill-' + c.status + '"><b>' + esc(c.status) + "</b> " +
        esc(shortName[c.id] || c.name) + " " + c.score + "/20</span>";
    }).join("");

    var findings = [];
    result.categories.forEach(function (c) {
      c.findings.forEach(function (f) {
        findings.push({ cat: c.name, f: f });
      });
    });
    var items = findings.map(function (row) {
      var f = row.f;
      var loc = f.line ? "L" + f.line + " · " : "";
      var q = f.quote ? " “" + esc(f.quote) + "”" : "";
      return "<li><span class=\"mono tag\">" + esc(row.cat) + "</span> " + loc + esc(f.note || "") + q + "</li>";
    }).join("");

    el.innerHTML =
      '<div class="report" aria-live="polite">' +
        '<div class="report-sum">' +
          '<div class="report-score">' +
            '<span class="score-num">' + result.score + ' <small>/ 100</small></span>' +
            '<span class="letter letter-' + letterCls + '">' + result.letter + "</span>" +
          "</div>" +
          '<p class="mono report-meta">' + result.lines + " lines · " + result.tokens + " tokens · 5 checks, 20 pts each</p>" +
          '<div class="gpills">' + pills + "</div>" +
        "</div>" +
        "<h2>Exact findings</h2>" +
        (result.empty
          ? "<p class=\"lede\">Paste AGENTS.md, CLAUDE.md, or a .mdc file — or hit <b>Load messy sample</b>.</p>"
          : "<ul class=\"findings\">" + items + "</ul>") +
        '<div class="snip fixbox"><div class="bar"><span>Copyable fix checklist</span>' +
        '<button type="button" class="copy-fixes">Copy fixes as Markdown</button></div>' +
        "<pre id=\"fix-md\">" + esc(result.checklist) + "</pre></div>" +
        '<div class="next">' +
          "<p>Want a file that already passes? Grab the free 40-line Starter <a href=\"/#free\">AGENTS.md</a>." +
          ' Stack-specific packs live on <a href="/packs/">/packs/</a> — if you want enforcement beyond prose rules, ' +
          "<b>DRW-04 Claude Code Kit</b> and <b>DRW-06 Supabase + Next.js Kit</b> ship executable hooks.</p>" +
        "</div>" +
      "</div>";
    el.hidden = false;

    var btn = el.querySelector(".copy-fixes");
    var pre = el.querySelector("#fix-md");
    if (btn && pre) {
      btn.addEventListener("click", function () {
        var t = pre.textContent || "";
        var done = function () {
          btn.textContent = "Copied!";
          setTimeout(function () { btn.textContent = "Copy fixes as Markdown"; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(t).then(done, function () {
            btn.textContent = "Select it";
          });
        } else {
          btn.textContent = "Select it";
        }
      });
    }
  }

  function updateCounter() {
    var ta = document.getElementById("rules");
    var st = document.getElementById("stats");
    if (!ta || !st) return;
    st.textContent = fmtStats(countStats(ta.value));
  }

  function runGrade() {
    var ta = document.getElementById("rules");
    if (!ta) return;
    render(grade(ta.value));
    var res = document.getElementById("results");
    if (res) {
      var reduce = false;
      try { reduce = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
      res.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }

  function setText(value, thenGrade) {
    var ta = document.getElementById("rules");
    if (!ta) return;
    ta.value = value;
    updateCounter();
    if (thenGrade) runGrade();
  }

  function readFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      setText(String(reader.result || ""), false);
    };
    reader.readAsText(file);
  }

  function init() {
    var ta = document.getElementById("rules");
    if (!ta) return;
    var ed = document.getElementById("editor");
    ta.addEventListener("input", updateCounter);
    updateCounter();

    var gradeBtn = document.getElementById("grade-btn");
    var messyBtn = document.getElementById("messy-btn");
    var cleanBtn = document.getElementById("clean-btn");
    var clearBtn = document.getElementById("clear-btn");
    var fileBtn = document.getElementById("file-input");

    if (gradeBtn) gradeBtn.addEventListener("click", runGrade);
    if (messyBtn) messyBtn.addEventListener("click", function () { setText(MESSY, true); });
    if (cleanBtn) cleanBtn.addEventListener("click", function () { setText(CLEAN, true); });
    if (clearBtn) clearBtn.addEventListener("click", function () {
      setText("", false);
      var res = document.getElementById("results");
      if (res) { res.hidden = true; res.innerHTML = ""; }
    });
    if (fileBtn) fileBtn.addEventListener("change", function () {
      readFile(fileBtn.files && fileBtn.files[0]);
      fileBtn.value = "";
    });

    function onDrop(e) {
      e.preventDefault();
      if (ed) ed.classList.remove("drag");
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) readFile(f);
    }
    function onDrag(e) {
      e.preventDefault();
      if (ed) ed.classList.add("drag");
    }
    function onLeave(e) {
      e.preventDefault();
      if (ed) ed.classList.remove("drag");
    }
    var target = ed || ta;
    target.addEventListener("dragover", onDrag);
    target.addEventListener("dragenter", onDrag);
    target.addEventListener("dragleave", onLeave);
    target.addEventListener("drop", onDrop);
  }

  var api = {
    grade: grade,
    countStats: countStats,
    samples: { messy: MESSY, clean: CLEAN },
    init: init
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AKDGrader = api;

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
