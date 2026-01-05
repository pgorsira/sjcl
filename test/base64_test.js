/**
 * Tests for the SJCL Base64 codec
 * Test vectors from RFC 4648
 */

new sjcl.test.TestCase("Base64 RFC 4648 test vectors", function (cb) {
  if (!sjcl.codec.base64) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // RFC 4648 Section 10 test vectors
  var vectors = [
    ["", ""],
    ["f", "Zg=="],
    ["fo", "Zm8="],
    ["foo", "Zm9v"],
    ["foob", "Zm9vYg=="],
    ["fooba", "Zm9vYmE="],
    ["foobar", "Zm9vYmFy"]
  ];

  for (var i = 0; i < vectors.length; i++) {
    var input = vectors[i][0];
    var expected = vectors[i][1];

    // Convert string to bits using UTF-8 codec
    var bits = sjcl.codec.utf8String.toBits(input);
    var encoded = sjcl.codec.base64.fromBits(bits);

    this.require(encoded === expected,
      "Encoding '" + input + "': expected '" + expected + "', got '" + encoded + "'");

    // Test decoding
    if (expected.length > 0) {
      var decoded = sjcl.codec.base64.toBits(expected);
      var decodedStr = sjcl.codec.utf8String.fromBits(decoded);
      this.require(decodedStr === input,
        "Decoding '" + expected + "': expected '" + input + "', got '" + decodedStr + "'");
    }
  }

  cb && cb();
});

new sjcl.test.TestCase("Base64 round-trip test", function (cb) {
  if (!sjcl.codec.base64) {
    this.unimplemented();
    cb && cb();
    return;
  }

  var testStrings = [
    "",
    "a",
    "ab",
    "abc",
    "abcd",
    "Hello, World!",
    "The quick brown fox jumps over the lazy dog",
    "1234567890",
    "!@#$%^&*()_+-=[]{}|;':\",./<>?"
  ];

  for (var i = 0; i < testStrings.length; i++) {
    var original = testStrings[i];
    var bits = sjcl.codec.utf8String.toBits(original);
    var encoded = sjcl.codec.base64.fromBits(bits);
    var decoded = sjcl.codec.base64.toBits(encoded);
    var result = sjcl.codec.utf8String.fromBits(decoded);

    this.require(result === original,
      "Round-trip failed for '" + original + "': got '" + result + "'");
  }

  cb && cb();
});

new sjcl.test.TestCase("Base64 without padding (_noEquals)", function (cb) {
  if (!sjcl.codec.base64) {
    this.unimplemented();
    cb && cb();
    return;
  }

  var vectors = [
    ["f", "Zg"],      // normally "Zg=="
    ["fo", "Zm8"],    // normally "Zm8="
    ["foob", "Zm9vYg"] // normally "Zm9vYg=="
  ];

  for (var i = 0; i < vectors.length; i++) {
    var input = vectors[i][0];
    var expected = vectors[i][1];

    var bits = sjcl.codec.utf8String.toBits(input);
    var encoded = sjcl.codec.base64.fromBits(bits, true); // _noEquals = true

    this.require(encoded === expected,
      "Encoding without padding '" + input + "': expected '" + expected + "', got '" + encoded + "'");

    // Decoding should still work (decoder strips = and whitespace)
    var decoded = sjcl.codec.base64.toBits(expected);
    var decodedStr = sjcl.codec.utf8String.fromBits(decoded);
    this.require(decodedStr === input,
      "Decoding without padding '" + expected + "': expected '" + input + "', got '" + decodedStr + "'");
  }

  cb && cb();
});

new sjcl.test.TestCase("Base64url encoding", function (cb) {
  if (!sjcl.codec.base64url) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Base64url uses - instead of + and _ instead of /
  // and typically no padding
  var testCases = [
    ["subjects?_d", "c3ViamVjdHM_X2Q"],  // contains ? which encodes to something with /
  ];

  // Test that base64url works and doesn't produce + or /
  var bits = sjcl.codec.utf8String.toBits("test+data/here");
  var encoded = sjcl.codec.base64url.fromBits(bits);

  this.require(encoded.indexOf('+') === -1, "base64url should not contain +");
  this.require(encoded.indexOf('/') === -1, "base64url should not contain /");
  this.require(encoded.indexOf('=') === -1, "base64url should not contain =");

  // Round-trip test
  var decoded = sjcl.codec.base64url.toBits(encoded);
  var result = sjcl.codec.utf8String.fromBits(decoded);
  this.require(result === "test+data/here", "base64url round-trip works");

  cb && cb();
});

new sjcl.test.TestCase("Base64 binary data (all byte values)", function (cb) {
  if (!sjcl.codec.base64 || !sjcl.codec.bytes) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Create array with all possible byte values
  var bytes = [];
  for (var i = 0; i < 256; i++) {
    bytes.push(i);
  }

  var bits = sjcl.codec.bytes.toBits(bytes);
  var encoded = sjcl.codec.base64.fromBits(bits);
  var decoded = sjcl.codec.base64.toBits(encoded);
  var result = sjcl.codec.bytes.fromBits(decoded);

  this.require(result.length === bytes.length,
    "Length mismatch: expected " + bytes.length + ", got " + result.length);

  for (var i = 0; i < bytes.length; i++) {
    this.require(result[i] === bytes[i],
      "Byte mismatch at position " + i + ": expected " + bytes[i] + ", got " + result[i]);
  }

  cb && cb();
});

new sjcl.test.TestCase("Base64 decoding with whitespace", function (cb) {
  if (!sjcl.codec.base64) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Base64 decoder should ignore whitespace
  var encoded = "Zm9v\nYmFy";  // "foobar" with newline
  var decoded = sjcl.codec.base64.toBits(encoded);
  var result = sjcl.codec.utf8String.fromBits(decoded);

  this.require(result === "foobar", "Decoder handles newlines");

  // Test with spaces
  encoded = "Zm9v YmFy";  // "foobar" with space
  decoded = sjcl.codec.base64.toBits(encoded);
  result = sjcl.codec.utf8String.fromBits(decoded);

  this.require(result === "foobar", "Decoder handles spaces");

  // Test with tabs
  encoded = "Zm9v\tYmFy";  // "foobar" with tab
  decoded = sjcl.codec.base64.toBits(encoded);
  result = sjcl.codec.utf8String.fromBits(decoded);

  this.require(result === "foobar", "Decoder handles tabs");

  cb && cb();
});

new sjcl.test.TestCase("Base64 decoding with/without padding", function (cb) {
  if (!sjcl.codec.base64) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // All these should decode to "f"
  var variants = ["Zg==", "Zg=", "Zg"];

  for (var i = 0; i < variants.length; i++) {
    var decoded = sjcl.codec.base64.toBits(variants[i]);
    var result = sjcl.codec.utf8String.fromBits(decoded);
    this.require(result === "f",
      "Decoding '" + variants[i] + "': expected 'f', got '" + result + "'");
  }

  cb && cb();
});

new sjcl.test.TestCase("Base64 invalid character throws exception", function (cb) {
  if (!sjcl.codec.base64) {
    this.unimplemented();
    cb && cb();
    return;
  }

  var invalidInputs = [
    "Zg==$",    // $ is not valid
    "Zg==!",    // ! is not valid
    "Zg==@",    // @ is not valid
    "Zm9vYmF#"  // # is not valid
  ];

  for (var i = 0; i < invalidInputs.length; i++) {
    var threw = false;
    try {
      sjcl.codec.base64.toBits(invalidInputs[i]);
    } catch (e) {
      threw = true;
      this.require(e instanceof sjcl.exception.invalid,
        "Throws sjcl.exception.invalid for '" + invalidInputs[i] + "'");
    }
    this.require(threw,
      "Invalid input '" + invalidInputs[i] + "' should throw exception");
  }

  cb && cb();
});

new sjcl.test.TestCase("Base64 empty input handling", function (cb) {
  if (!sjcl.codec.base64) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Empty bits should encode to empty string
  var encoded = sjcl.codec.base64.fromBits([]);
  this.require(encoded === "", "Empty bits encodes to empty string");

  // Empty string should decode to empty bits
  var decoded = sjcl.codec.base64.toBits("");
  this.require(decoded.length === 0, "Empty string decodes to empty bits");

  cb && cb();
});

new sjcl.test.TestCase("Base64 long input", function (cb) {
  if (!sjcl.codec.base64 || !sjcl.codec.bytes) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Create a large array of bytes
  var bytes = [];
  for (var i = 0; i < 10000; i++) {
    bytes.push(i % 256);
  }

  var bits = sjcl.codec.bytes.toBits(bytes);
  var encoded = sjcl.codec.base64.fromBits(bits);
  var decoded = sjcl.codec.base64.toBits(encoded);
  var result = sjcl.codec.bytes.fromBits(decoded);

  this.require(result.length === bytes.length,
    "Long input round-trip preserves length");

  var mismatch = false;
  for (var i = 0; i < bytes.length && !mismatch; i++) {
    if (result[i] !== bytes[i]) {
      mismatch = true;
      this.fail("Mismatch at position " + i);
    }
  }

  if (!mismatch) {
    this.require(true, "Long input round-trip preserves data");
  }

  cb && cb();
});
