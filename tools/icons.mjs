// Progressive tax-bracket emblem for MY LHDN Income Tax Calc (#1f4e43 + #f5f3ec).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function drawIcon(n) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;

      // Outer ledger frame
      const inFrame = nx >= 0.22 && nx <= 0.78 && ny >= 0.20 && ny <= 0.80;
      const onBorder = inFrame && (nx < 0.27 || nx > 0.73 || ny < 0.25 || ny > 0.75);

      // Three ascending progressive bracket bars inside the frame
      const bar1 = nx >= 0.34 && nx <= 0.46 && ny >= 0.55 && ny <= 0.68;
      const bar2 = nx >= 0.48 && nx <= 0.60 && ny >= 0.44 && ny <= 0.68;
      const bar3 = nx >= 0.62 && nx <= 0.70 && ny >= 0.32 && ny <= 0.68;

      const ink = onBorder || bar1 || bar2 || bar3;
      data.writeUIntBE(ink ? 0xf5f3ec : 0x1f4e43, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  writeFileSync('icons/app-' + n + '.png', drawIcon(n));
}
