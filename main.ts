// The Clockwork Lighthouse — hand-in program (Node 22, standard library only).
// The adventure itself is the game/ folder beside this file: static files a
// desktop browser opens offline, with no build step and no network request.
// This program copies game/ and screenshots/ into the output directory and
// writes dossier.json there with the vendored make.fun library, exactly as
// the kit requires. Play it locally with `node serve.ts` (localhost:8080).
// Outside the grader, MAKEFUN_OUTPUT_DIR names the output directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps mirrored from the gate, so a local run fails loudly on anything the
// scorer would refuse: four screenshots at 256 KiB each at most, game/ at
// most 993 entries and 48 MiB, paths at most 1000 bytes, dossier text capped.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, err));
  process.exitCode = 1;
}

/**
 * List every reason buildDossier would refuse the copied tree, not just the
 * first one it stops at, so a local run shows the whole list in one go.
 */
function refusalReport(dir: string, err: Error): string {
  const found: string[] = [];
  const fmt = (v: number): string => v.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  try {
    let entries = 0;
    let bytes = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const entriesHere = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
      for (const entry of entriesHere) {
        const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
        entries += 1;
        const st = lstatSync(join(gameDir, path));
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) bytes += st.size;
        else found.push(`dossier: game/${path} is a symbolic link or special file (game/ holds plain files and directories only)`);
        if (Buffer.byteLength(path) > 1000) found.push(`dossier cap: game/${path} is a path over 1000 bytes`);
      }
    }
    if (entries > 993) found.push(`dossier cap: game/ has ${fmt(entries)} files and directories (max 993)`);
    if (bytes > 50331648) found.push(`dossier cap: game/'s files come to ${fmt(bytes)} bytes (max 48 MiB)`);
    const indexSize = lstatSync(join(gameDir, 'index.html')).size;
    if (indexSize > 1048576) found.push(`dossier cap: game/index.html is ${fmt(indexSize)} bytes (max 1 MiB)`);
  } catch {
    found.push('dossier: game/ is missing or not a directory');
  }
  const shotsDir = join(dir, 'screenshots');
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max 4)`);
    const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    for (const name of shots) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      if (bytes > maxShotBytes) found.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max 256 KiB)`);
    }
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory');
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length} ${found.length === 1 ? 'reason' : 'reasons'}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
