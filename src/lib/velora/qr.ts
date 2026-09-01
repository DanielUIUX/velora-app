// Small dependency-free QR encoder used by the public VELORA invitation.
// It emits QR Version 8 / error correction M, enough for normal VELORA URLs.
const EXP_TABLE = new Array<number>(256);
const LOG_TABLE = new Array<number>(256);
for (let i = 0; i < 8; i += 1) EXP_TABLE[i] = 1 << i;
for (let i = 8; i < 256; i += 1) {
  EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
}
for (let i = 0; i < 255; i += 1) LOG_TABLE[EXP_TABLE[i]] = i;

function gexp(n: number) {
  let value = n;
  while (value < 0) value += 255;
  while (value >= 256) value -= 255;
  return EXP_TABLE[value];
}

function glog(n: number) {
  if (n < 1) throw new Error("QR log(0)");
  return LOG_TABLE[n];
}

function polyMultiply(a: number[], b: number[]) {
  const out = new Array(a.length + b.length - 1).fill(0);
  for (let i = 0; i < a.length; i += 1) {
    for (let j = 0; j < b.length; j += 1) {
      if (a[i] && b[j]) out[i + j] ^= gexp(glog(a[i]) + glog(b[j]));
    }
  }
  return out;
}

function errorPolynomial(length: number) {
  let poly = [1];
  for (let i = 0; i < length; i += 1) poly = polyMultiply(poly, [1, gexp(i)]);
  return poly;
}

function remainder(data: number[], ecLength: number) {
  const divisor = errorPolynomial(ecLength);
  const work = [...data, ...new Array(ecLength).fill(0)];
  for (let i = 0; i < data.length; i += 1) {
    const coefficient = work[i];
    if (!coefficient) continue;
    const ratio = glog(coefficient) - glog(divisor[0]);
    for (let j = 0; j < divisor.length; j += 1) {
      if (divisor[j]) work[i + j] ^= gexp(glog(divisor[j]) + ratio);
    }
  }
  return work.slice(work.length - ecLength);
}

class BitBuffer {
  data: number[] = [];
  length = 0;

  put(value: number, length: number) {
    for (let i = length - 1; i >= 0; i -= 1) this.putBit(((value >>> i) & 1) === 1);
  }

  putBit(bit: boolean) {
    const index = Math.floor(this.length / 8);
    if (this.data.length <= index) this.data.push(0);
    if (bit) this.data[index] |= 0x80 >>> (this.length % 8);
    this.length += 1;
  }
}

function bchTypeInfo(data: number) {
  let d = data << 10;
  const g = 0x537;
  const digit = (n: number) => {
    let value = n;
    let count = 0;
    while (value) {
      count += 1;
      value >>>= 1;
    }
    return count;
  };
  while (digit(d) - digit(g) >= 0) d ^= g << (digit(d) - digit(g));
  return ((data << 10) | d) ^ 0x5412;
}

function bchTypeNumber(data: number) {
  let d = data << 12;
  const g = 0x1f25;
  const digit = (n: number) => {
    let value = n;
    let count = 0;
    while (value) {
      count += 1;
      value >>>= 1;
    }
    return count;
  };
  while (digit(d) - digit(g) >= 0) d ^= g << (digit(d) - digit(g));
  return (data << 12) | d;
}

export function makeQrMatrix(text: string): boolean[][] {
  const version = 8;
  const size = version * 4 + 17; // 49
  const dataCodewords = 154;
  const ecLength = 22;
  const bytes = Array.from(new TextEncoder().encode(text));
  if (bytes.length > 150) throw new Error("VELORA QR URL is too long.");

  const bits = new BitBuffer();
  bits.put(0b0100, 4); // byte mode
  bits.put(bytes.length, 8);
  bytes.forEach((byte) => bits.put(byte, 8));
  if (bits.length + 4 <= dataCodewords * 8) bits.put(0, 4);
  while (bits.length % 8 !== 0) bits.putBit(false);
  let pad = true;
  while (bits.data.length < dataCodewords) {
    bits.put(pad ? 0xec : 0x11, 8);
    pad = !pad;
  }

  // V8-M: 2 blocks (60/38) + 2 blocks (61/39), each 22 EC bytes.
  const dataLengths = [38, 38, 39, 39];
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  dataLengths.forEach((length) => {
    const block = bits.data.slice(offset, offset + length);
    offset += length;
    dataBlocks.push(block);
    ecBlocks.push(remainder(block, ecLength));
  });

  const codewords: number[] = [];
  const maxData = Math.max(...dataLengths);
  for (let i = 0; i < maxData; i += 1) {
    dataBlocks.forEach((block) => {
      if (i < block.length) codewords.push(block[i]);
    });
  }
  for (let i = 0; i < ecLength; i += 1) ecBlocks.forEach((block) => codewords.push(block[i]));

  const matrix: Array<Array<boolean | null>> = Array.from({ length: size }, () =>
    new Array<boolean | null>(size).fill(null)
  );

  const setProbe = (row: number, col: number) => {
    for (let r = -1; r <= 7; r += 1) {
      if (row + r < 0 || row + r >= size) continue;
      for (let c = -1; c <= 7; c += 1) {
        if (col + c < 0 || col + c >= size) continue;
        matrix[row + r][col + c] =
          (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
          (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4);
      }
    }
  };
  setProbe(0, 0);
  setProbe(size - 7, 0);
  setProbe(0, size - 7);

  const centers = [6, 24, 42];
  centers.forEach((row) =>
    centers.forEach((col) => {
      if (matrix[row][col] !== null) return;
      for (let r = -2; r <= 2; r += 1) {
        for (let c = -2; c <= 2; c += 1) {
          matrix[row + r][col + c] = Math.max(Math.abs(r), Math.abs(c)) !== 1;
        }
      }
    })
  );

  for (let i = 8; i < size - 8; i += 1) {
    if (matrix[i][6] === null) matrix[i][6] = i % 2 === 0;
    if (matrix[6][i] === null) matrix[6][i] = i % 2 === 0;
  }

  // Format info: EC M (00) + mask 0.
  const typeInfo = bchTypeInfo(0);
  for (let i = 0; i < 15; i += 1) {
    const mod = ((typeInfo >> i) & 1) === 1;
    if (i < 6) matrix[i][8] = mod;
    else if (i < 8) matrix[i + 1][8] = mod;
    else matrix[size - 15 + i][8] = mod;

    if (i < 8) matrix[8][size - i - 1] = mod;
    else if (i < 9) matrix[8][15 - i] = mod;
    else matrix[8][15 - i - 1] = mod;
  }
  matrix[size - 8][8] = true;

  const typeNumber = bchTypeNumber(version);
  for (let i = 0; i < 18; i += 1) {
    const mod = ((typeNumber >> i) & 1) === 1;
    matrix[Math.floor(i / 3)][(i % 3) + size - 8 - 3] = mod;
    matrix[(i % 3) + size - 8 - 3][Math.floor(i / 3)] = mod;
  }

  let row = size - 1;
  let direction = -1;
  let byteIndex = 0;
  let bitIndex = 7;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    while (true) {
      for (let c = 0; c < 2; c += 1) {
        const x = col - c;
        if (matrix[row][x] !== null) continue;
        let dark = false;
        if (byteIndex < codewords.length) dark = ((codewords[byteIndex] >>> bitIndex) & 1) === 1;
        if ((row + x) % 2 === 0) dark = !dark; // mask 0
        matrix[row][x] = dark;
        bitIndex -= 1;
        if (bitIndex < 0) {
          byteIndex += 1;
          bitIndex = 7;
        }
      }
      row += direction;
      if (row < 0 || row >= size) {
        row -= direction;
        direction = -direction;
        break;
      }
    }
  }

  return matrix.map((line) => line.map(Boolean));
}
