'use strict';

const fs = require('fs');
const path = require('path');

const AUDIO_DIR = path.join(__dirname, '..', 'assets', 'audio');
const EXPECTED = [
  'tile_click',
  'pickaxe_hit',
  'tile_shatter',
  'card_flip',
  'points_gained',
  'volcano_rumble',
  'meteor_boom',
  'rare_shimmer',
  'swap_whoosh',
  'correct',
  'wrong',
  'win_fanfare',
];

let failed = false;

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  failed = true;
}

for (const name of EXPECTED) {
  const filePath = path.join(AUDIO_DIR, `${name}.wav`);
  if (!fs.existsSync(filePath)) {
    fail(`Missing ${name}.wav`);
    continue;
  }
  const buf = fs.readFileSync(filePath);
  if (buf.length < 44) {
    fail(`${name}.wav too small (${buf.length} bytes)`);
    continue;
  }

  const riff = buf.toString('ascii', 0, 4);
  const riffSize = buf.readUInt32LE(4);
  const wave = buf.toString('ascii', 8, 12);
  const fmt = buf.toString('ascii', 12, 16);
  const fmtSize = buf.readUInt32LE(16);
  const audioFormat = buf.readUInt16LE(20);
  const channels = buf.readUInt16LE(22);
  const sampleRate = buf.readUInt32LE(24);
  const byteRate = buf.readUInt32LE(28);
  const blockAlign = buf.readUInt16LE(32);
  const bitsPerSample = buf.readUInt16LE(34);
  const dataTag = buf.toString('ascii', 36, 40);
  const dataSize = buf.readUInt32LE(40);

  if (riff !== 'RIFF' || wave !== 'WAVE' || fmt !== 'fmt ' || dataTag !== 'data') {
    fail(`${name}.wav invalid WAV header`);
    continue;
  }
  if (riffSize !== buf.length - 8) {
    fail(`${name}.wav RIFF size mismatch (${riffSize} vs ${buf.length - 8})`);
  }
  if (fmtSize !== 16 || audioFormat !== 1 || channels !== 1 || bitsPerSample !== 16) {
    fail(`${name}.wav expected 16-bit mono PCM (fmt=${audioFormat}, ch=${channels}, bits=${bitsPerSample})`);
  }
  if (byteRate !== sampleRate * 2 || blockAlign !== 2) {
    fail(`${name}.wav byteRate/blockAlign mismatch`);
  }
  if (dataSize !== buf.length - 44) {
    fail(`${name}.wav data size mismatch (${dataSize} vs ${buf.length - 44})`);
  }

  const numSamples = dataSize / 2;
  const duration = numSamples / sampleRate;
  if (duration <= 0 || duration >= 1.5) {
    fail(`${name}.wav duration ${duration.toFixed(3)}s out of (0, 1.5) range`);
  }

  let peakInt = 0;
  let clipped = 0;
  for (let i = 0; i < numSamples; i++) {
    const s = Math.abs(buf.readInt16LE(44 + i * 2));
    if (s > peakInt) peakInt = s;
    if (s >= 32767) clipped++;
  }
  const peakLinear = peakInt / 32767;
  const peakDb = peakLinear > 0 ? 20 * Math.log10(peakLinear) : -Infinity;

  if (clipped > 0) {
    fail(`${name}.wav has ${clipped} clipped samples`);
  }
  if (peakDb < -8.0 || peakDb > -4.0) {
    fail(`${name}.wav peak ${peakDb.toFixed(2)} dB outside [-8, -4] dB target`);
  }

  console.log(
    `OK  ${name.padEnd(15)} ${duration.toFixed(2)}s  ${sampleRate}Hz  16-bit mono  peak ${peakDb.toFixed(2)} dB  ${buf.length} bytes`
  );
}

if (failed) {
  process.exit(1);
}
console.log(`All ${EXPECTED.length} WAV files passed header, duration, and level checks.`);
