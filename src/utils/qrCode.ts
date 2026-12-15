export function generateQRMatrix(text: string): number[][] {
  const size = 29;
  const m: (number | null)[][] = Array.from({ length: size }, () => Array(size).fill(null));

  const setFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        m[rr][cc] = inOuter && (onBorder || inCenter) ? 1 : 0;
      }
    }
  };

  setFinder(0, 0);
  setFinder(0, size - 7);
  setFinder(size - 7, 0);

  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      m[22 + r][22 + c] = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0) ? 1 : 0;
    }
  }
  for (let i = 8; i < size - 8; i++) {
    m[6][i] = i % 2 === 0 ? 1 : 0;
    m[i][6] = i % 2 === 0 ? 1 : 0;
  }
  m[size - 8][8] = 1;

  for (let i = 0; i < 9; i++) {
    if (m[8][i] === null) m[8][i] = 0;
    if (m[i][8] === null) m[i][8] = 0;
  }
  for (let i = size - 8; i < size; i++) {
    if (m[8][i] === null) m[8][i] = 0;
    if (m[i][8] === null) m[i][8] = 0;
  }

  const bytes = Array.from(new TextEncoder().encode(text));
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  bytes.forEach((b) => pushBits(b, 8));
  pushBits(0, 4);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCw: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    dataCw.push(v);
  }
  let padIdx = 0;
  while (dataCw.length < 55) {
    dataCw.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx++;
  }

  const exp = new Uint8Array(512);
  const log = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    exp[i] = x;
    log[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
  const gfMul = (a: number, b: number) => (a === 0 || b === 0 ? 0 : exp[log[a] + log[b]]);
  let gen = [1];
  for (let i = 0; i < 15; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], exp[i]);
    }
    gen = next;
  }
  const ecc = new Array(15).fill(0);
  for (const d of dataCw) {
    const factor = d ^ ecc[0];
    ecc.shift();
    ecc.push(0);
    for (let j = 0; j < 15; j++) ecc[j] ^= gfMul(gen[j + 1], factor);
  }
  const allCw = dataCw.concat(ecc);
  const stream: number[] = [];
  allCw.forEach((b) => {
    for (let i = 7; i >= 0; i--) stream.push((b >> i) & 1);
  });

  let bitIdx = 0;
  let up = true;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = up ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (m[r][c] === null) {
          const bit = bitIdx < stream.length ? stream[bitIdx++] : 0;
          m[r][c] = (r + c) % 2 === 0 ? bit ^ 1 : bit;
        }
      }
    }
    up = !up;
  }

  const fmt = [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0];
  for (let i = 0; i < 6; i++) m[8][i] = fmt[i];
  m[8][7] = fmt[6];
  m[8][8] = fmt[7];
  m[7][8] = fmt[8];
  for (let i = 9; i < 15; i++) m[14 - i][8] = fmt[i];
  for (let i = 0; i < 8; i++) m[8][size - 1 - i] = fmt[14 - i];
  for (let i = 0; i < 7; i++) m[size - 1 - i][8] = fmt[i];

  return m.map((row) => row.map((cell) => (cell === 1 ? 1 : 0)));
}
