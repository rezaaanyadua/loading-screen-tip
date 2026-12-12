// Loading Screen Tip for Real Life (make.fun entry).
//
// The whole program does one small job: it writes a single loading
// screen tip to entry.txt inside the output directory. The grader
// reads /output/entry.txt; locally, point MAKEFUN_OUTPUT_DIR at a
// scratch folder instead:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// There is no network call and nothing is read from disk except the
// read-back check at the end. The tip itself is the string literal
// below, so what the judge sees is exactly what is reviewed here.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The joke, and why it is shaped this way.
//
// Sitting in a parked car after arriving home is the unofficial pause
// button of adult life: engine off, phone down, nobody asking for
// anything yet. A loading screen tip would frame that as a feature,
// all fake helpfulness. The turn is that the pause is never empty:
// rent, the one bill that never waits politely outside, has already
// climbed in and taken the passenger seat. One image, one turn, and
// the second person keeps it in loading screen voice.
const TIP =
    'Tip: If you sit in your parked car long enough, adulthood pauses, but rent is already waiting in the passenger seat.';

// The gate from the bounty rules: entry.txt must hold UTF-8 text of
// 1 to 160 characters, and the tip itself must be one sentence of at
// most 25 words. The program refuses to write anything that would
// fail either limit, so a future edit to the line above cannot slip
// an invalid entry past the scorer by accident.
const MAX_CHARS = 160;
const MAX_WORDS = 25;

function fail(reason: string): never {
    process.stderr.write('loading-screen-tip: ' + reason + '\n');
    process.exit(1);
}

if (TIP.trim().length === 0) {
    fail('the tip is empty, the gate needs at least 1 character');
}

if (TIP.length > MAX_CHARS) {
    fail(
        'the tip is ' + TIP.length + ' characters, the gate allows at most ' + MAX_CHARS,
    );
}

// One sentence, one line: a line break would hand the judge two
// fragments instead of a tip, and a second sentence-ending mark
// would break the single-sentence rule even inside the word limit.
// The colon after "Tip" is fine; only . ! ? end a sentence, and the
// tip is allowed exactly one of those, at the very end.
if (TIP.includes('\n') || TIP.includes('\r')) {
    fail('the tip must be a single line, no line breaks allowed');
}

const sentenceEnders = TIP.match(/[.!?]/g) ?? [];
if (sentenceEnders.length !== 1 || !/[.!?]$/.test(TIP)) {
    fail(
        'the tip must be exactly one sentence ending in . ! or ?, found ' +
            sentenceEnders.length +
            ' sentence-ending marks',
    );
}

const words = TIP.trim().split(/\s+/);
if (words.length > MAX_WORDS) {
    fail(
        'the tip is ' + words.length + ' words, the bounty allows at most ' + MAX_WORDS,
    );
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, 'entry.txt');
writeFileSync(entryPath, TIP, 'utf8');

// Read the file back before claiming success. If the bytes on disk
// differ from the tip above (a truncated write, a stray newline),
// the judge would read a different line than the one intended, so
// treat any mismatch as a hard failure rather than a warning.
const written = readFileSync(entryPath, 'utf8');
if (written !== TIP) {
    fail('read-back mismatch: entry.txt does not match the tip');
}

process.stdout.write(
    'loading-screen-tip: wrote ' +
        TIP.length +
        ' characters (' +
        words.length +
        ' words) to ' +
        entryPath +
        '\n',
);
