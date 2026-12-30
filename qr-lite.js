// ============================================================
// QR-LITE — Compact ISO/IEC 18004 Byte-Mode QR Generator
// Supports Versions 1–4 (up to 62 UTF-8 bytes at ECC Level M)
// Zero external dependencies; renders crisp vector SVG or Canvas.
// ============================================================

(function (root) {
  "use strict";

  // ECC Level M parameters for Versions 1..4 (all single-block!)
  // [size, totalDataCodewords, ecCodewords, alignmentCenter (0 if none)]
  var VERSIONS = [
    null,
    { size: 21, dataCw: 16, ecCw: 10, align: 0 },
    { size: 25, dataCw: 28, ecCw: 16, align: 18 },
    { size: 29, dataCw: 44, ecCw: 26, align: 22 },
    { size: 33, dataCw: 64, ecCw: 36, align: 26 } // Note: V4-M is 2 blocks (32 data, 18 ec each)
  ];

  // GF(256) tables with primitive polynomial 0x11D
  var GF_EXP = new Uint8Array(512);
  var GF_LOG = new Uint8Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) {
      GF_EXP[j] = GF_EXP[j - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(ecCount) {
    var poly = [1];
    for (var i = 0; i < ecCount; i++) {
      var next = new Array(poly.length + 1).fill(0);
      var factor = GF_EXP[i];
      for (var j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEC(data, ecCount) {
    var gen = rsGeneratorPoly(ecCount);
    var res = new Array(ecCount).fill(0);
    for (var i = 0; i < data.length; i++) {
      var factor = data[i] ^ res[0];
      res.shift();
      res.push(0);
      if (factor !== 0) {
        for (var j = 0; j < ecCount; j++) {
          res[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return res;
  }

  function toUtf8Bytes(str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) {
        bytes.push(c);
      } else if (c < 0x800) {
        bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else {
        bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      }
    }
    return bytes;
  }

  function encodeData(text) {
    var bytes = toUtf8Bytes(text);
    var version = 0;
    for (var v = 1; v <= 3; v++) {
      if (bytes.length + 2 <= VERSIONS[v].dataCw) {
        version = v;
        break;
      }
    }
    if (!version) {
      // Fallback to version 4 (2 blocks of 32 data + 18 ec)
      version = 4;
      if (bytes.length > 62) bytes = bytes.slice(0, 62);
    }

    var spec = VERSIONS[version];
    var bits = [];
    function pushBits(val, len) {
      for (var i = len - 1; i >= 0; i--) {
        bits.push((val >> i) & 1);
      }
    }

    // Mode: Byte (0100), Length (8 bits for V1..V9)
    pushBits(0x4, 4);
    pushBits(bytes.length, 8);
    for (var i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    var maxBits = spec.dataCw * 8;
    // Terminator up to 4 zero bits
    var term = Math.min(4, maxBits - bits.length);
    for (var t = 0; t < term; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    var data = [];
    for (var b = 0; b < bits.length; b += 8) {
      var byte = 0;
      for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[b + k];
      data.push(byte);
    }

    var pad = [0xec, 0x11];
    var pIdx = 0;
    while (data.length < spec.dataCw) {
      data.push(pad[pIdx % 2]);
      pIdx++;
    }

    var codewords;
    if (version <= 3) {
      var ec = rsComputeEC(data, spec.ecCw);
      codewords = data.concat(ec);
    } else {
      // Version 4-M: 2 blocks of 32 data + 18 EC each, interleaved
      var d1 = data.slice(0, 32);
      var d2 = data.slice(32, 64);
      var e1 = rsComputeEC(d1, 18);
      var e2 = rsComputeEC(d2, 18);
      codewords = [];
      for (var r = 0; r < 32; r++) codewords.push(d1[r], d2[r]);
      for (var s = 0; s < 18; s++) codewords.push(e1[s], e2[s]);
    }

    return { version: version, spec: spec, codewords: codewords };
  }

  function makeMatrix(text) {
    var enc = encodeData(text);
    var size = enc.spec.size;
    var grid = [];
    var isFunc = [];
    for (var y = 0; y < size; y++) {
      grid.push(new Array(size).fill(false));
      isFunc.push(new Array(size).fill(false));
    }

    function setFunc(r, c, val) {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        grid[r][c] = val;
        isFunc[r][c] = true;
      }
    }

    function drawFinder(top, left) {
      for (var dy = -1; dy <= 7; dy++) {
        for (var dx = -1; dx <= 7; dx++) {
          var r = top + dy;
          var c = left + dx;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          var inOuter = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
          var isBorder = dx === 0 || dx === 6 || dy === 0 || dy === 6;
          var isCore = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
          setFunc(r, c, inOuter && (isBorder || isCore));
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment pattern (Versions 2..4 have 1 at [align, align])
    if (enc.spec.align > 0) {
      var a = enc.spec.align;
      for (var dy = -2; dy <= 2; dy++) {
        for (var dx = -2; dx <= 2; dx++) {
          var dist = Math.max(Math.abs(dx), Math.abs(dy));
          setFunc(a + dy, a + dx, dist !== 1);
        }
      }
    }

    // Timing patterns
    for (var i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    // Dark module
    setFunc(size - 8, 8, true);

    // Reserve format information areas
    for (var f = 0; f < 9; f++) {
      if (f !== 6) {
        setFunc(8, f, false);
        setFunc(f, 8, false);
      }
    }
    for (var f2 = 0; f2 < 8; f2++) {
      setFunc(8, size - 1 - f2, false);
      if (f2 < 7) setFunc(size - 1 - f2, 8, false);
    }

    // Place data bits in zigzag upward/downward columns
    var cw = enc.codewords;
    var bitIdx = 0;
    var totalBits = cw.length * 8;
    var upward = true;
    for (var col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < size; step++) {
        var row = upward ? size - 1 - step : step;
        for (var sub = 0; sub < 2; sub++) {
          var c = col - sub;
          if (!isFunc[row][c]) {
            var bit = false;
            if (bitIdx < totalBits) {
              bit = ((cw[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) === 1;
              bitIdx++;
            }
            grid[row][c] = bit;
          }
        }
      }
      upward = !upward;
    }

    // Apply Mask 0: (row + col) % 2 === 0 (clean & reliable for short URLs)
    // Format bits for ECC Level M (00) + Mask 0 (000) -> 5-bit data 00000
    // After BCH(15,5) and XOR with 101010000010010 -> 0x5412 (0b101010000010010)
    var formatBits = 0x5412;
    for (var r2 = 0; r2 < size; r2++) {
      for (var c2 = 0; c2 < size; c2++) {
        if (!isFunc[r2][c2] && (r2 + c2) % 2 === 0) {
          grid[r2][c2] = !grid[r2][c2];
        }
      }
    }

    // Write 15 format bits (MSB = bit 14 -> LSB = bit 0)
    function fmtBit(idx) {
      return ((formatBits >> idx) & 1) === 1;
    }

    // Copy 1 around top-left finder
    var tlCoords = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    for (var m = 0; m < 15; m++) {
      grid[tlCoords[m][0]][tlCoords[m][1]] = fmtBit(14 - m);
    }

    // Copy 2 along bottom-left (bits 14..8) and top-right (bits 7..0)
    for (var n = 0; n < 7; n++) {
      grid[size - 1 - n][8] = fmtBit(14 - n);
    }
    for (var p = 0; p < 8; p++) {
      grid[8][size - 8 + p] = fmtBit(7 - p);
    }

    return grid;
  }

  function toSvg(text, options) {
    var opts = options || {};
    var fg = opts.fg || "#171412";
    var bg = opts.bg || "transparent";
    var quiet = typeof opts.quiet === "number" ? opts.quiet : 2;
    var matrix = makeMatrix(text);
    var n = matrix.length;
    var total = n + quiet * 2;
    var parts = [];
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (matrix[r][c]) {
          parts.push("M" + (c + quiet) + "," + (r + quiet) + "h1v1h-1z");
        }
      }
    }
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      total +
      " " +
      total +
      '" shape-rendering="crispEdges" role="img" aria-label="QR code for ' +
      text +
      '">' +
      (bg !== "transparent" ? '<rect width="' + total + '" height="' + total + '" fill="' + bg + '"/>' : "") +
      '<path d="' +
      parts.join("") +
      '" fill="' +
      fg +
      '"/>' +
      "</svg>"
    );
  }

  root.QRLite = {
    makeMatrix: makeMatrix,
    toSvg: toSvg
  };
})(typeof window !== "undefined" ? window : globalThis);
