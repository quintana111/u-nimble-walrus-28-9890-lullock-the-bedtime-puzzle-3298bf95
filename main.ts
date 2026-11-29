// Lullock hand-in (Node 22, standard library only): the game is this directory's
// game/ folder, plain static files a desktop browser loads offline (game/index.html
// and its ES modules, no library and no network request), and this program hands it
// in. It copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored make.fun
// library. Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=/tmp/lullock/out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's own caps: only text_max_bytes shapes the dossier's bytes; the rest
// refuse an entry the scorer would refuse (more than 4 screenshots or one over
// 256 KiB; more than 993 entries in game/ or 48 MiB of game files in all, or a
// path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`main.ts: wrote ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalSummary(out, caps, err));
  process.exitCode = 1;
}

// A short report of what buildDossier refused, in plain words: each problem it
// names, one line each, so a local run shows the fix before anything is submitted.
function refusalSummary(dir: string, caps: DossierCaps, err: Error): string {
  const problems: string[] = [];
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  const countTree = (root: string): { entries: number; bytes: number; links: string[] } => {
    let entries = 0;
    let bytes = 0;
    const links: string[] = [];
    const stack = [root];
    while (stack.length > 0) {
      const current = stack.pop()!;
      for (const entry of readdirSync(current, { withFileTypes: true })) {
        entries += 1;
        const path = join(current, entry.name);
        const st = lstatSync(path);
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) bytes += st.size;
        else links.push(path.replace(`${dir}/`, ''));
      }
    }
    return { entries, bytes, links };
  };
  try {
    const game = countTree(gameDir);
    if (game.entries > caps.game_max_files) {
      problems.push(`game/ holds ${game.entries} files and directories (max ${caps.game_max_files})`);
    }
    if (game.bytes > caps.game_max_bytes) {
      problems.push(`game/'s files come to ${game.bytes} bytes (max ${caps.game_max_bytes})`);
    }
    for (const link of game.links.slice(0, 5)) {
      problems.push(`game/${link} is a link or special file (game/ holds plain files only)`);
    }
    if (!existsSync(join(gameDir, 'index.html'))) {
      problems.push('game/index.html is missing');
    }
  } catch {
    problems.push('game/ cannot be read');
  }
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > 4) problems.push(`screenshots/ holds ${shots.length} files (max 4)`);
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > caps.screenshots!.max_bytes) {
        problems.push(`screenshots/${name} is ${size} bytes (max ${caps.screenshots!.max_bytes})`);
      }
    }
  } catch {
    problems.push('screenshots/ cannot be read');
  }
  const lines = ['main.ts: no dossier.json written: buildDossier refuses this entry.'];
  for (const problem of problems) lines.push(`  ${problem}`);
  lines.push(`(buildDossier stopped at the first it met: ${err.message})`);
  return lines.join('\n');
}
