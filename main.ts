// Hand-in runner for this entry. It takes the two directories that make up the submission — the
// static game in game/ and its renders in screenshots/ — checks them, copies them byte for byte
// into the hand-in directory, and writes dossier.json there with the vendored make.fun library.
//
// Inside the grader's container the hand-in directory is /output; anywhere else, point
// MAKEFUN_OUTPUT_DIR at it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The runner's contract: every problem it can name itself gets one line naming the broken file,
// then exit 1 — a failed pre-flight, a tree that holds a link or special file, or a dossier the
// vendored library refuses. A clean run ends with a short report of what was handed in.

import { copyFileSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import type { Stats, Dirent } from 'node:fs';
import { join, parse, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

// Where this repo sits, and where the hand-in goes (MAKEFUN_OUTPUT_DIR stands in for /output).
const repo = resolve(fileURLToPath(new URL('.', import.meta.url)));
const handIn = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// A render is a JPEG or PNG file; an entry hands in 3 or 4 of them, none over 256 KiB, the first
// by name serving as the cover.
const RENDER = /\.(jpg|jpeg|png)$/i;
const RENDER_MIN = 3;
const RENDER_MAX = 4;
const RENDER_MAX_BYTES = 256 * 1024;

// The scorer's own caps (reference/gate.json), as every kit hands them in: only text_max_bytes
// shapes the dossier's bytes; the rest make the library refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** One line, the file that broke the check named in it, then stop. */
function stop(reason: string): never {
  console.error(`hand-in refused: ${reason}`);
  process.exit(1);
}

const fmt = (n: number): string => n.toLocaleString('en-US');

/** Pre-flight: the checks a hand-in cannot survive. Nothing is touched while any of them is pending. */
function preflight(): void {
  // The page a browser opens, sitting at game/'s root, under 1 MiB.
  const page = join(repo, 'game', 'index.html');
  let pageStat: Stats;
  try {
    pageStat = lstatSync(page);
  } catch {
    stop('game/index.html is missing: game/ must hold the page a browser opens at its root');
  }
  if (!pageStat.isFile()) stop('game/index.html is not a plain file');
  if (pageStat.size > INDEX_HTML_MAX_BYTES) {
    stop(`game/index.html is ${fmt(pageStat.size)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }

  // The renders: 3 or 4 image files, each under 256 KiB, and nothing else visible among them.
  let listed: Dirent[];
  try {
    listed = readdirSync(join(repo, 'screenshots'), { withFileTypes: true });
  } catch {
    stop('screenshots/ is missing or unreadable: an entry hands in 3 or 4 PNG or JPEG renders of its game');
  }
  const renders = listed.filter((e) => !e.name.startsWith('.'));
  const stray = renders.find((e) => !(e.isFile() && RENDER.test(e.name)));
  if (stray !== undefined) {
    stop(`screenshots/${stray.name} is not a PNG or JPEG file: screenshots/ holds only the images`);
  }
  if (renders.length < RENDER_MIN || renders.length > RENDER_MAX) {
    const names = renders.map((e) => e.name).join(', ');
    stop(`screenshots/ holds ${renders.length} images (${names}), want ${RENDER_MIN} to ${RENDER_MAX}`);
  }
  for (const e of renders) {
    const size = lstatSync(join(repo, 'screenshots', e.name)).size;
    if (size > RENDER_MAX_BYTES) stop(`screenshots/${e.name} is ${fmt(size)} bytes (max ${fmt(RENDER_MAX_BYTES)})`);
  }
}

/**
 * Copy one tree byte for byte as plain files and answer how many files it held and their byte
 * total. Directories are re-created; anything that is not a plain file or directory — a symbolic
 * link, a fifo, a socket — stops the run, since a hand-in holds plain files only.
 */
function copyTree(fromRoot: string, toRoot: string, label: string): { files: number; bytes: number } {
  mkdirSync(toRoot, { recursive: true });
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(fromRoot, { withFileTypes: true })) {
    const from = join(fromRoot, entry.name);
    const to = join(toRoot, entry.name);
    const shown = `${label}/${entry.name}`;
    if (entry.isDirectory()) {
      const inner = copyTree(from, to, shown);
      files += inner.files;
      bytes += inner.bytes;
    } else if (entry.isFile()) {
      copyFileSync(from, to);
      files += 1;
      bytes += lstatSync(from).size;
    } else {
      stop(`${shown} is a symbolic link or special file: a hand-in holds plain files only`);
    }
  }
  return { files, bytes };
}

// ---- the run: guard, check, wipe, copy, dossier, report ----

// The hand-in directory is about to be wiped, so it must not be the repo itself, a filesystem
// root, or anything the repo sits inside.
if (handIn === parse(handIn).root || handIn === repo || repo.startsWith(handIn + sep)) {
  stop(`refusing to wipe ${handIn}: the hand-in directory must not hold or sit above this repo`);
}

preflight();

rmSync(handIn, { recursive: true, force: true });
mkdirSync(handIn, { recursive: true });
const game = copyTree(join(repo, 'game'), join(handIn, 'game'), 'game');
const renders = copyTree(join(repo, 'screenshots'), join(handIn, 'screenshots'), 'screenshots');

let dossierSize = 0;
try {
  const dossier = buildDossier(handIn, caps);
  writeFileSync(join(handIn, 'dossier.json'), dossier);
  dossierSize = dossier.byteLength;
} catch (err) {
  if (err instanceof DossierError) stop(`the vendored library refuses this entry: ${err.message}`);
  throw err;
}

console.log(
  [
    `handed in to ${handIn}`,
    `  game/         ${fmt(game.files)} files, ${fmt(game.bytes)} bytes`,
    `  screenshots/  ${fmt(renders.files)} files, ${fmt(renders.bytes)} bytes`,
    `  dossier.json  ${fmt(dossierSize)} bytes`,
  ].join('\n'),
);
