#!/usr/bin/env node
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const G = require(path.join(root, "docs/grader/grader.js"));

function fail(msg) {
  console.error("FAIL:", msg);
  process.exit(1);
}

function ok(msg) {
  console.log("ok:", msg);
}

const messy = G.grade(G.samples.messy);
const clean = G.grade(G.samples.clean);
const empty = G.grade("");
const blank = G.grade("   \n\n  ");

ok("messy " + messy.score + "/100 " + messy.letter + " · " + messy.lines + " lines / " + messy.tokens + " tokens");
messy.categories.forEach(function (c) {
  ok("  messy " + c.id + " " + c.score + "/20 " + c.status + " · findings " + c.findings.length);
});

ok("clean " + clean.score + "/100 " + clean.letter + " · " + clean.lines + " lines / " + clean.tokens + " tokens");
clean.categories.forEach(function (c) {
  ok("  clean " + c.id + " " + c.score + "/20 " + c.status);
});

ok("empty empty=" + empty.empty + " score=" + empty.score + " letter=" + empty.letter);
ok("blank empty=" + blank.empty + " score=" + blank.score);

if (!messy.empty) {
  /* continue */
} else fail("messy should not be empty");

if (messy.score >= 60) fail("messy should score low, got " + messy.score);
messy.categories.forEach(function (c) {
  if (c.status === "pass") fail("messy " + c.id + " should not pass, got " + c.score + "/20");
  if (!c.findings.length) fail("messy " + c.id + " needs findings");
});

if (clean.score < 90) fail("clean should score 90+, got " + clean.score);
if (clean.letter !== "A") fail("clean letter should be A, got " + clean.letter);
if (clean.lines < 25 || clean.lines > 150) fail("clean line count off: " + clean.lines);
if (clean.categories.some(function (c) { return c.score < 16; })) {
  fail("clean should pass every category: " + clean.categories.map(function (c) { return c.id + "=" + c.score; }).join(", "));
}

if (!empty.empty || empty.score !== 0 || empty.letter !== "F") fail("empty handling broken");
if (!blank.empty) fail("whitespace should be treated as empty");

var stats = G.countStats("abcd");
if (stats.tokens !== 1) fail("token estimate Math.ceil(chars/4) failed: " + stats.tokens);

console.log("all grader checks passed");
