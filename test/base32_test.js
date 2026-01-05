/**
 * Tests for the SJCL Base32 codec
 * Test vectors from RFC 4648
 */

new sjcl.test.TestCase("Base32 RFC 4648 test vectors", function (cb) {
  if (!sjcl.codec.base32) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // RFC 4648 Section 10 test vectors for base32
  var vectors = [
    ["", ""],
    ["f", "MY======"],
    ["fo", "MZXQ===="],
    ["foo", "MZXW6==="],
    ["foob", "MZXW6YQ="],
    ["fooba", "MZXW6YTB"],
    ["foobar", "MZXW6YTBOI======"]
  ];

  for (var i = 0; i < vectors.length; i++) {
    var input = vectors[i][0];
    var expected = vectors[i][1];

    // Convert string to bits using UTF-8 codec
    var bits = sjcl.codec.utf8String.toBits(input);
    var encoded = sjcl.codec.base32.fromBits(bits);

    this.require(encoded === expected,
      "Encoding '" + input + "': expected '" + expected + "', got '" + encoded + "'");

    // Test decoding
    if (expected.length > 0) {
      var decoded = sjcl.codec.base32.toBits(expected);
      var decodedStr = sjcl.codec.utf8String.fromBits(decoded);
      this.require(decodedStr === input,
        "Decoding '" + expected + "': expected '" + input + "', got '" + decodedStr + "'");
    }
  }

  cb && cb();
});

new sjcl.test.TestCase("Base32hex RFC 4648 test vectors", function (cb) {
  if (!sjcl.codec.base32hex) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // RFC 4648 Section 10 test vectors for base32hex
  var vectors = [
    ["", ""],
    ["f", "CO======"],
    ["fo", "CPNG===="],
    ["foo", "CPNMU==="],
    ["foob", "CPNMUOG="],
    ["fooba", "CPNMUOJ1"],
    ["foobar", "CPNMUOJ1E8======"]
  ];

  for (var i = 0; i < vectors.length; i++) {
    var input = vectors[i][0];
    var expected = vectors[i][1];

    // Convert string to bits using UTF-8 codec
    var bits = sjcl.codec.utf8String.toBits(input);
    var encoded = sjcl.codec.base32hex.fromBits(bits);

    this.require(encoded === expected,
      "Encoding '" + input + "': expected '" + expected + "', got '" + encoded + "'");

    // Test decoding
    if (expected.length > 0) {
      var decoded = sjcl.codec.base32hex.toBits(expected);
      var decodedStr = sjcl.codec.utf8String.fromBits(decoded);
      this.require(decodedStr === input,
        "Decoding '" + expected + "': expected '" + input + "', got '" + decodedStr + "'");
    }
  }

  cb && cb();
});

new sjcl.test.TestCase("Base32 round-trip test", function (cb) {
  if (!sjcl.codec.base32) {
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
    "abcde",
    "Hello, World!",
    "The quick brown fox",
    "1234567890"
  ];

  for (var i = 0; i < testStrings.length; i++) {
    var original = testStrings[i];
    var bits = sjcl.codec.utf8String.toBits(original);
    var encoded = sjcl.codec.base32.fromBits(bits);
    var decoded = sjcl.codec.base32.toBits(encoded);
    var result = sjcl.codec.utf8String.fromBits(decoded);

    this.require(result === original,
      "Round-trip failed for '" + original + "': got '" + result + "'");
  }

  cb && cb();
});

new sjcl.test.TestCase("Base32 without padding", function (cb) {
  if (!sjcl.codec.base32) {
    this.unimplemented();
    cb && cb();
    return;
  }

  var vectors = [
    ["f", "MY"],        // normally "MY======"
    ["fo", "MZXQ"],     // normally "MZXQ===="
    ["foo", "MZXW6"],   // normally "MZXW6==="
    ["foob", "MZXW6YQ"] // normally "MZXW6YQ="
  ];

  for (var i = 0; i < vectors.length; i++) {
    var input = vectors[i][0];
    var expected = vectors[i][1];

    var bits = sjcl.codec.utf8String.toBits(input);
    var encoded = sjcl.codec.base32.fromBits(bits, true); // _noEquals = true

    this.require(encoded === expected,
      "Encoding without padding '" + input + "': expected '" + expected + "', got '" + encoded + "'");

    // Decoding should still work
    var decoded = sjcl.codec.base32.toBits(expected);
    var decodedStr = sjcl.codec.utf8String.fromBits(decoded);
    this.require(decodedStr === input,
      "Decoding without padding '" + expected + "': expected '" + input + "', got '" + decodedStr + "'");
  }

  cb && cb();
});

new sjcl.test.TestCase("Base32 case insensitivity", function (cb) {
  if (!sjcl.codec.base32) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Base32 should decode both uppercase and lowercase
  var lowercase = "mzxw6ytboi======";
  var uppercase = "MZXW6YTBOI======";
  var mixed = "MzXw6YtBoI======";

  var decodedLower = sjcl.codec.base32.toBits(lowercase);
  var decodedUpper = sjcl.codec.base32.toBits(uppercase);
  var decodedMixed = sjcl.codec.base32.toBits(mixed);

  var resultLower = sjcl.codec.utf8String.fromBits(decodedLower);
  var resultUpper = sjcl.codec.utf8String.fromBits(decodedUpper);
  var resultMixed = sjcl.codec.utf8String.fromBits(decodedMixed);

  this.require(resultLower === "foobar", "Lowercase decodes correctly");
  this.require(resultUpper === "foobar", "Uppercase decodes correctly");
  this.require(resultMixed === "foobar", "Mixed case decodes correctly");

  cb && cb();
});

new sjcl.test.TestCase("Base32 binary data (all byte values)", function (cb) {
  if (!sjcl.codec.base32 || !sjcl.codec.bytes) {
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
  var encoded = sjcl.codec.base32.fromBits(bits);
  var decoded = sjcl.codec.base32.toBits(encoded);
  var result = sjcl.codec.bytes.fromBits(decoded);

  this.require(result.length === bytes.length,
    "Length mismatch: expected " + bytes.length + ", got " + result.length);

  for (var i = 0; i < bytes.length; i++) {
    this.require(result[i] === bytes[i],
      "Byte mismatch at position " + i + ": expected " + bytes[i] + ", got " + result[i]);
  }

  cb && cb();
});

new sjcl.test.TestCase("Base32 whitespace handling", function (cb) {
  if (!sjcl.codec.base32) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Base32 decoder should ignore whitespace
  var encoded = "MZXW6\nYTBOI======";  // "foobar" with newline
  var decoded = sjcl.codec.base32.toBits(encoded);
  var result = sjcl.codec.utf8String.fromBits(decoded);

  this.require(result === "foobar", "Decoder handles newlines");

  // Test with spaces
  encoded = "MZXW6 YTBOI======";  // "foobar" with space
  decoded = sjcl.codec.base32.toBits(encoded);
  result = sjcl.codec.utf8String.fromBits(decoded);

  this.require(result === "foobar", "Decoder handles spaces");

  cb && cb();
});

new sjcl.test.TestCase("Base32 invalid character throws exception", function (cb) {
  if (!sjcl.codec.base32) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Note: base32 will try to fall back to base32hex on invalid chars,
  // so we need chars that are invalid in both alphabets
  var invalidInputs = [
    "MZXW6YTB!",  // ! is not valid in either
    "MZXW6YTB@",  // @ is not valid in either
    "MZXW6YTB#",  // # is not valid in either
    "MZXW6YTB$"   // $ is not valid in either
  ];

  for (var i = 0; i < invalidInputs.length; i++) {
    var threw = false;
    try {
      sjcl.codec.base32.toBits(invalidInputs[i]);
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

new sjcl.test.TestCase("Base32 empty input handling", function (cb) {
  if (!sjcl.codec.base32) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Empty bits should encode to empty string
  var encoded = sjcl.codec.base32.fromBits([]);
  this.require(encoded === "", "Empty bits encodes to empty string");

  // Empty string should decode to empty bits
  var decoded = sjcl.codec.base32.toBits("");
  this.require(decoded.length === 0, "Empty string decodes to empty bits");

  cb && cb();
});

new sjcl.test.TestCase("Base32 alphabet verification", function (cb) {
  if (!sjcl.codec.base32) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Verify base32 uses the correct alphabet by testing round-trip encoding
  // Use a known value that exercises different parts of the alphabet

  // Test that base32 encoding produces only valid alphabet characters (A-Z, 2-7)
  var testBits = sjcl.codec.utf8String.toBits("Test123");
  var encoded = sjcl.codec.base32.fromBits(testBits);

  // Remove padding for alphabet check
  var noPadding = encoded.replace(/=/g, '');

  // Verify all characters are in the base32 alphabet
  var validChars = /^[A-Z2-7]*$/;
  this.require(validChars.test(noPadding), "Base32 uses correct alphabet (A-Z, 2-7)");

  // Test that base32hex encoding produces only valid characters (0-9, A-V)
  var encodedHex = sjcl.codec.base32hex.fromBits(testBits);
  var noPaddingHex = encodedHex.replace(/=/g, '');

  var validHexChars = /^[0-9A-V]*$/;
  this.require(validHexChars.test(noPaddingHex), "Base32hex uses correct alphabet (0-9, A-V)");

  cb && cb();
});
