/**
 * Tests for the SJCL Bytes codec
 */

new sjcl.test.TestCase("Bytes codec basic round-trip", function (cb) {
  if (!sjcl.codec.bytes) {
    this.unimplemented();
    cb && cb();
    return;
  }

  var testCases = [
    [],
    [0],
    [255],
    [0, 1, 2, 3],
    [255, 254, 253, 252],
    [0, 128, 255],
    [1, 2, 3, 4, 5, 6, 7, 8]
  ];

  for (var i = 0; i < testCases.length; i++) {
    var original = testCases[i];
    var bits = sjcl.codec.bytes.toBits(original);
    var result = sjcl.codec.bytes.fromBits(bits);

    this.require(result.length === original.length,
      "Test " + i + ": length mismatch");

    for (var j = 0; j < original.length; j++) {
      this.require(result[j] === original[j],
        "Test " + i + ": byte mismatch at position " + j);
    }
  }

  cb && cb();
});

new sjcl.test.TestCase("Bytes codec all byte values", function (cb) {
  if (!sjcl.codec.bytes) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Test all 256 possible byte values
  var bytes = [];
  for (var i = 0; i < 256; i++) {
    bytes.push(i);
  }

  var bits = sjcl.codec.bytes.toBits(bytes);
  var result = sjcl.codec.bytes.fromBits(bits);

  this.require(result.length === 256, "All 256 bytes preserved");

  for (var i = 0; i < 256; i++) {
    this.require(result[i] === i,
      "Byte value " + i + " mismatch: got " + result[i]);
  }

  cb && cb();
});

new sjcl.test.TestCase("Bytes codec empty array", function (cb) {
  if (!sjcl.codec.bytes) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Empty array should produce empty bits
  var bits = sjcl.codec.bytes.toBits([]);
  this.require(bits.length === 0, "Empty bytes produces empty bits");

  // Empty bits should produce empty array
  var result = sjcl.codec.bytes.fromBits([]);
  this.require(result.length === 0, "Empty bits produces empty bytes");

  cb && cb();
});

new sjcl.test.TestCase("Bytes codec word boundary tests", function (cb) {
  if (!sjcl.codec.bytes) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Test arrays of various lengths around word boundaries
  // A word is 32 bits = 4 bytes
  for (var len = 1; len <= 16; len++) {
    var bytes = [];
    for (var i = 0; i < len; i++) {
      bytes.push(i);
    }

    var bits = sjcl.codec.bytes.toBits(bytes);
    var result = sjcl.codec.bytes.fromBits(bits);

    this.require(result.length === len,
      "Length " + len + ": preserved");

    for (var i = 0; i < len; i++) {
      this.require(result[i] === bytes[i],
        "Length " + len + ", position " + i + ": byte mismatch");
    }
  }

  cb && cb();
});

new sjcl.test.TestCase("Bytes codec known bit values", function (cb) {
  if (!sjcl.codec.bytes || !sjcl.codec.hex) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Test that specific byte arrays produce expected bit arrays
  var vectors = [
    // [bytes, expected hex]
    [[0x00], "00"],
    [[0xFF], "ff"],
    [[0x01, 0x02, 0x03, 0x04], "01020304"],
    [[0xDE, 0xAD, 0xBE, 0xEF], "deadbeef"],
    [[0x00, 0x00, 0x00, 0x00], "00000000"],
    [[0xFF, 0xFF, 0xFF, 0xFF], "ffffffff"],
    [[0x12, 0x34, 0x56, 0x78, 0x9A], "123456789a"]
  ];

  for (var i = 0; i < vectors.length; i++) {
    var bytes = vectors[i][0];
    var expectedHex = vectors[i][1];

    var bits = sjcl.codec.bytes.toBits(bytes);
    var hex = sjcl.codec.hex.fromBits(bits);

    this.require(hex === expectedHex,
      "Test " + i + ": expected '" + expectedHex + "', got '" + hex + "'");
  }

  cb && cb();
});

new sjcl.test.TestCase("Bytes codec from hex bits", function (cb) {
  if (!sjcl.codec.bytes || !sjcl.codec.hex) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Convert hex to bits, then to bytes
  var vectors = [
    ["00", [0x00]],
    ["ff", [0xFF]],
    ["0102", [0x01, 0x02]],
    ["01020304", [0x01, 0x02, 0x03, 0x04]],
    ["deadbeef", [0xDE, 0xAD, 0xBE, 0xEF]],
    ["0123456789abcdef", [0x01, 0x23, 0x45, 0x67, 0x89, 0xAB, 0xCD, 0xEF]]
  ];

  for (var i = 0; i < vectors.length; i++) {
    var hex = vectors[i][0];
    var expectedBytes = vectors[i][1];

    var bits = sjcl.codec.hex.toBits(hex);
    var bytes = sjcl.codec.bytes.fromBits(bits);

    this.require(bytes.length === expectedBytes.length,
      "Test " + i + ": length mismatch");

    for (var j = 0; j < expectedBytes.length; j++) {
      this.require(bytes[j] === expectedBytes[j],
        "Test " + i + ", position " + j + ": expected " + expectedBytes[j] + ", got " + bytes[j]);
    }
  }

  cb && cb();
});

new sjcl.test.TestCase("Bytes codec large array", function (cb) {
  if (!sjcl.codec.bytes) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Test a large array
  var bytes = [];
  for (var i = 0; i < 10000; i++) {
    bytes.push(i % 256);
  }

  var bits = sjcl.codec.bytes.toBits(bytes);
  var result = sjcl.codec.bytes.fromBits(bits);

  this.require(result.length === bytes.length, "Large array length preserved");

  var mismatch = false;
  for (var i = 0; i < bytes.length && !mismatch; i++) {
    if (result[i] !== bytes[i]) {
      mismatch = true;
      this.fail("Mismatch at position " + i + ": expected " + bytes[i] + ", got " + result[i]);
    }
  }

  if (!mismatch) {
    this.require(true, "Large array content preserved");
  }

  cb && cb();
});

new sjcl.test.TestCase("Bytes codec interop with base64", function (cb) {
  if (!sjcl.codec.bytes || !sjcl.codec.base64) {
    this.unimplemented();
    cb && cb();
    return;
  }

  var bytes = [0x00, 0x10, 0x83, 0x10, 0x51, 0x87, 0x20, 0x92, 0x8B];
  var expectedBase64 = "ABCDEFGHIos=";

  var bits = sjcl.codec.bytes.toBits(bytes);
  var base64 = sjcl.codec.base64.fromBits(bits);

  this.require(base64 === expectedBase64,
    "Bytes to base64: expected '" + expectedBase64 + "', got '" + base64 + "'");

  // And back
  var decodedBits = sjcl.codec.base64.toBits(base64);
  var decodedBytes = sjcl.codec.bytes.fromBits(decodedBits);

  this.require(decodedBytes.length === bytes.length, "Round-trip length preserved");

  for (var i = 0; i < bytes.length; i++) {
    this.require(decodedBytes[i] === bytes[i],
      "Round-trip position " + i + ": expected " + bytes[i] + ", got " + decodedBytes[i]);
  }

  cb && cb();
});

new sjcl.test.TestCase("Bytes codec zero-filled arrays", function (cb) {
  if (!sjcl.codec.bytes) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Test arrays of zeros of various lengths
  for (var len = 1; len <= 20; len++) {
    var bytes = [];
    for (var i = 0; i < len; i++) {
      bytes.push(0);
    }

    var bits = sjcl.codec.bytes.toBits(bytes);
    var result = sjcl.codec.bytes.fromBits(bits);

    this.require(result.length === len,
      "Zero array length " + len + " preserved");

    for (var i = 0; i < len; i++) {
      this.require(result[i] === 0,
        "Zero array length " + len + ", position " + i + " is zero");
    }
  }

  cb && cb();
});

new sjcl.test.TestCase("Bytes codec 0xFF-filled arrays", function (cb) {
  if (!sjcl.codec.bytes) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Test arrays of 0xFF of various lengths
  for (var len = 1; len <= 20; len++) {
    var bytes = [];
    for (var i = 0; i < len; i++) {
      bytes.push(0xFF);
    }

    var bits = sjcl.codec.bytes.toBits(bytes);
    var result = sjcl.codec.bytes.fromBits(bits);

    this.require(result.length === len,
      "0xFF array length " + len + " preserved");

    for (var i = 0; i < len; i++) {
      this.require(result[i] === 0xFF,
        "0xFF array length " + len + ", position " + i + " is 0xFF");
    }
  }

  cb && cb();
});

new sjcl.test.TestCase("Bytes codec partial word handling", function (cb) {
  if (!sjcl.codec.bytes) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Test that partial words (non-4-byte-aligned) are handled correctly
  // by checking the bit length
  var testLengths = [1, 2, 3, 5, 6, 7, 9, 10, 11];

  for (var i = 0; i < testLengths.length; i++) {
    var len = testLengths[i];
    var bytes = [];
    for (var j = 0; j < len; j++) {
      bytes.push(j + 1);
    }

    var bits = sjcl.codec.bytes.toBits(bytes);
    var bitLength = sjcl.bitArray.bitLength(bits);

    this.require(bitLength === len * 8,
      "Length " + len + ": bit length should be " + (len * 8) + ", got " + bitLength);
  }

  cb && cb();
});
