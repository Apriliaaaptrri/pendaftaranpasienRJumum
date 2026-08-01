/*!
 * qr.js - Generator QR Code mandiri (mode byte, koreksi kesalahan level M)
 * Dibuat khusus untuk proyek Pendaftaran Rawat Jalan RSUD Prof. dr. Soekandar.
 * Tanpa dependensi eksternal, aman dipakai offline.
 */
(function (global) {
  'use strict';

  /* ---------- Galois Field 256 ---------- */
  var EXP = new Uint8Array(512);
  var LOG = new Uint8Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(n) {
    var poly = [1];
    for (var i = 0; i < n; i++) {
      var next = new Array(poly.length + 1).fill(0);
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    var gen = rsGenerator(ecLen);
    var res = new Array(ecLen).fill(0);
    for (var i = 0; i < data.length; i++) {
      var factor = data[i] ^ res[0];
      res.shift();
      res.push(0);
      if (factor !== 0) {
        for (var j = 0; j < ecLen; j++) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return res;
  }

  /* ---------- Tabel versi untuk level koreksi M ---------- */
  // [total data codewords, EC per blok, jumlah blok grup 1, data per blok grup 1,
  //  jumlah blok grup 2, data per blok grup 2]
  var VERSION_M = {
    1: [16, 10, 1, 16, 0, 0],
    2: [28, 16, 1, 28, 0, 0],
    3: [44, 26, 1, 44, 0, 0],
    4: [64, 18, 2, 32, 0, 0],
    5: [86, 24, 2, 43, 0, 0],
    6: [108, 16, 4, 27, 0, 0],
    7: [124, 18, 4, 31, 0, 0],
    8: [154, 22, 2, 38, 2, 39],
    9: [182, 22, 3, 36, 2, 37],
    10: [216, 26, 4, 43, 1, 44],
    11: [254, 30, 1, 50, 4, 51],
    12: [290, 22, 6, 39, 2, 40],
    13: [334, 22, 8, 33, 1, 34],
    14: [365, 24, 4, 40, 5, 41],
    15: [415, 24, 5, 41, 5, 42]
  };

  var ALIGN = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30],
    6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46],
    10: [6, 28, 50], 11: [6, 30, 54], 12: [6, 32, 58],
    13: [6, 34, 62], 14: [6, 26, 46, 66], 15: [6, 26, 48, 70]
  };

  function toBytes(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) {
        out.push(c);
      } else if (c < 0x800) {
        out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c < 0xd800 || c >= 0xe000) {
        out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      } else {
        i++;
        var cp = 0x10000 + (((c & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
        out.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      }
    }
    return out;
  }

  function pickVersion(byteLen) {
    for (var v = 1; v <= 15; v++) {
      var countBits = v <= 9 ? 8 : 16;
      var capacity = VERSION_M[v][0] * 8;
      if (4 + countBits + byteLen * 8 <= capacity) return v;
    }
    throw new Error('Data terlalu panjang untuk QR Code level M versi 15.');
  }

  function buildCodewords(bytes, version) {
    var info = VERSION_M[version];
    var totalData = info[0];
    var countBits = version <= 9 ? 8 : 16;
    var bits = [];

    function push(value, len) {
      for (var i = len - 1; i >= 0; i--) bits.push((value >> i) & 1);
    }

    push(0b0100, 4);            // penanda mode byte
    push(bytes.length, countBits);
    for (var i = 0; i < bytes.length; i++) push(bytes[i], 8);

    var capacity = totalData * 8;
    var terminator = Math.min(4, capacity - bits.length);
    push(0, terminator);
    while (bits.length % 8 !== 0) bits.push(0);

    var data = [];
    for (var b = 0; b < bits.length; b += 8) {
      var byteVal = 0;
      for (var k = 0; k < 8; k++) byteVal = (byteVal << 1) | bits[b + k];
      data.push(byteVal);
    }
    var pad = [0xec, 0x11], p = 0;
    while (data.length < totalData) data.push(pad[p++ % 2]);

    // Pecah menjadi blok
    var blocks = [], pos = 0;
    var g1 = info[2], d1 = info[3], g2 = info[4], d2 = info[5];
    for (var x = 0; x < g1; x++) { blocks.push(data.slice(pos, pos + d1)); pos += d1; }
    for (var y = 0; y < g2; y++) { blocks.push(data.slice(pos, pos + d2)); pos += d2; }

    var ecBlocks = blocks.map(function (blk) { return rsEncode(blk, info[1]); });

    // Interleave
    var result = [];
    var maxData = Math.max(d1, d2 || 0);
    for (var c = 0; c < maxData; c++) {
      for (var bi = 0; bi < blocks.length; bi++) {
        if (c < blocks[bi].length) result.push(blocks[bi][c]);
      }
    }
    for (var e = 0; e < info[1]; e++) {
      for (var bj = 0; bj < ecBlocks.length; bj++) result.push(ecBlocks[bj][e]);
    }
    return result;
  }

  function createMatrix(version) {
    var size = version * 4 + 17;
    var m = [], reserved = [];
    for (var i = 0; i < size; i++) {
      m.push(new Array(size).fill(0));
      reserved.push(new Array(size).fill(false));
    }

    function finder(r, c) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var rr = r + dr, cc = c + dc;
          if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
          var on = (dr >= 0 && dr <= 6 && (dc === 0 || dc === 6)) ||
                   (dc >= 0 && dc <= 6 && (dr === 0 || dr === 6)) ||
                   (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
          m[rr][cc] = on ? 1 : 0;
          reserved[rr][cc] = true;
        }
      }
    }
    finder(0, 0); finder(0, size - 7); finder(size - 7, 0);

    // Timing
    for (var t = 8; t < size - 8; t++) {
      var bit = t % 2 === 0 ? 1 : 0;
      m[6][t] = bit; reserved[6][t] = true;
      m[t][6] = bit; reserved[t][6] = true;
    }

    // Alignment
    var centers = ALIGN[version];
    for (var a = 0; a < centers.length; a++) {
      for (var b = 0; b < centers.length; b++) {
        var cr = centers[a], cc2 = centers[b];
        if ((cr <= 8 && cc2 <= 8) || (cr <= 8 && cc2 >= size - 9) || (cr >= size - 9 && cc2 <= 8)) continue;
        for (var dr2 = -2; dr2 <= 2; dr2++) {
          for (var dc2 = -2; dc2 <= 2; dc2++) {
            var on2 = Math.max(Math.abs(dr2), Math.abs(dc2)) !== 1;
            m[cr + dr2][cc2 + dc2] = on2 ? 1 : 0;
            reserved[cr + dr2][cc2 + dc2] = true;
          }
        }
      }
    }

    // Modul gelap tetap
    m[size - 8][8] = 1;
    reserved[size - 8][8] = true;

    // Area format
    for (var f = 0; f <= 8; f++) {
      if (!reserved[8][f]) { reserved[8][f] = true; m[8][f] = 0; }
      if (!reserved[f][8]) { reserved[f][8] = true; m[f][8] = 0; }
    }
    for (var f2 = 0; f2 < 8; f2++) {
      reserved[8][size - 1 - f2] = true; m[8][size - 1 - f2] = 0;
      reserved[size - 1 - f2][8] = true; m[size - 1 - f2][8] = 0;
    }

    // Area versi (versi 7 ke atas)
    if (version >= 7) {
      for (var vi = 0; vi < 18; vi++) {
        var r2 = Math.floor(vi / 3), c3 = vi % 3;
        reserved[r2][size - 11 + c3] = true;
        reserved[size - 11 + c3][r2] = true;
      }
    }
    return { matrix: m, reserved: reserved, size: size };
  }

  function placeData(state, codewords) {
    var m = state.matrix, reserved = state.reserved, size = state.size;
    var bitIndex = 0, total = codewords.length * 8;
    var up = true;
    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var i = 0; i < size; i++) {
        var row = up ? size - 1 - i : i;
        for (var k = 0; k < 2; k++) {
          var c = col - k;
          if (reserved[row][c]) continue;
          var bit = 0;
          if (bitIndex < total) {
            bit = (codewords[bitIndex >> 3] >> (7 - (bitIndex & 7))) & 1;
            bitIndex++;
          }
          m[row][c] = bit;
        }
      }
      up = !up;
    }
  }

  var MASKS = [
    function (i, j) { return (i + j) % 2 === 0; },
    function (i) { return i % 2 === 0; },
    function (i, j) { return j % 3 === 0; },
    function (i, j) { return (i + j) % 3 === 0; },
    function (i, j) { return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0; },
    function (i, j) { return ((i * j) % 2) + ((i * j) % 3) === 0; },
    function (i, j) { return (((i * j) % 2) + ((i * j) % 3)) % 2 === 0; },
    function (i, j) { return (((i + j) % 2) + ((i * j) % 3)) % 2 === 0; }
  ];

  function formatBits(maskId) {
    var data = (0b00 << 3) | maskId; // level M = 00
    var value = data << 10;
    for (var i = 4; i >= 0; i--) {
      if ((value >> (i + 10)) & 1) value ^= 0x537 << i;
    }
    return ((data << 10) | value) ^ 0x5412;
  }

  function versionBits(version) {
    var value = version << 12;
    for (var i = 5; i >= 0; i--) {
      if ((value >> (i + 12)) & 1) value ^= 0x1f25 << i;
    }
    return (version << 12) | value;
  }

  function applyFormat(state, maskId) {
    var bits = formatBits(maskId), m = state.matrix, size = state.size;
    for (var i = 0; i <= 5; i++) m[8][i] = (bits >> i) & 1;
    m[8][7] = (bits >> 6) & 1;
    m[8][8] = (bits >> 7) & 1;
    m[7][8] = (bits >> 8) & 1;
    for (var j = 9; j <= 14; j++) m[14 - j][8] = (bits >> j) & 1;

    for (var k = 0; k <= 7; k++) m[size - 1 - k][8] = (bits >> k) & 1;
    for (var l = 8; l <= 14; l++) m[8][size - 15 + l] = (bits >> l) & 1;
    m[size - 8][8] = 1;
  }

  function applyVersion(state, version) {
    if (version < 7) return;
    var bits = versionBits(version), m = state.matrix, size = state.size;
    for (var i = 0; i < 18; i++) {
      var bit = (bits >> i) & 1;
      var r = Math.floor(i / 3), c = i % 3;
      m[r][size - 11 + c] = bit;
      m[size - 11 + c][r] = bit;
    }
  }

  function penalty(m, size) {
    var score = 0, i, j, run, dark = 0;
    // Aturan 1: deret sejenis
    for (i = 0; i < size; i++) {
      run = 1;
      for (j = 1; j < size; j++) {
        if (m[i][j] === m[i][j - 1]) { run++; } else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
      run = 1;
      for (j = 1; j < size; j++) {
        if (m[j][i] === m[j - 1][i]) { run++; } else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    // Aturan 2: blok 2x2
    for (i = 0; i < size - 1; i++) {
      for (j = 0; j < size - 1; j++) {
        var v = m[i][j];
        if (v === m[i][j + 1] && v === m[i + 1][j] && v === m[i + 1][j + 1]) score += 3;
      }
    }
    // Aturan 3: pola 1:1:3:1:1
    var pat1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    var pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    function match(arr, pat) {
      for (var z = 0; z < 11; z++) if (arr[z] !== pat[z]) return false;
      return true;
    }
    for (i = 0; i < size; i++) {
      for (j = 0; j < size - 10; j++) {
        var rowArr = [], colArr = [];
        for (var z2 = 0; z2 < 11; z2++) { rowArr.push(m[i][j + z2]); colArr.push(m[j + z2][i]); }
        if (match(rowArr, pat1) || match(rowArr, pat2)) score += 40;
        if (match(colArr, pat1) || match(colArr, pat2)) score += 40;
      }
    }
    // Aturan 4: proporsi modul gelap
    for (i = 0; i < size; i++) for (j = 0; j < size; j++) if (m[i][j]) dark++;
    var percent = (dark * 100) / (size * size);
    score += Math.floor(Math.abs(percent - 50) / 5) * 10;
    return score;
  }

  function make(text) {
    var bytes = toBytes(String(text));
    var version = pickVersion(bytes.length);
    var codewords = buildCodewords(bytes, version);

    var best = null, bestScore = Infinity;
    for (var maskId = 0; maskId < 8; maskId++) {
      var state = createMatrix(version);
      placeData(state, codewords);
      applyVersion(state, version);
      applyFormat(state, maskId);
      var m = state.matrix, reserved = state.reserved, size = state.size;
      for (var i = 0; i < size; i++) {
        for (var j = 0; j < size; j++) {
          if (!reserved[i][j] && MASKS[maskId](i, j)) m[i][j] ^= 1;
        }
      }
      var sc = penalty(m, size);
      if (sc < bestScore) { bestScore = sc; best = { size: size, modules: m, version: version, mask: maskId }; }
    }
    return best;
  }

  function toCanvas(canvas, text, options) {
    var opt = options || {};
    var scale = opt.scale || 6;
    var margin = opt.margin === undefined ? 4 : opt.margin;
    var qr = make(text);
    var dim = (qr.size + margin * 2) * scale;
    canvas.width = dim;
    canvas.height = dim;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = opt.light || '#ffffff';
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = opt.dark || '#0b5d3b';
    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
        }
      }
    }
    return qr;
  }

  global.QRLite = { make: make, toCanvas: toCanvas };
})(typeof window !== 'undefined' ? window : this);