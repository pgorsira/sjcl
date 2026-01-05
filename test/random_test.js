/**
 * Tests for the SJCL random number generator (PRNG)
 * Based on Fortuna PRNG implementation
 */

new sjcl.test.TestCase("PRNG basic randomWords functionality", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Test that randomWords returns the correct number of words
  var words1 = sjcl.random.randomWords(1, 0);
  this.require(words1.length === 1, "randomWords(1) returns 1 word");

  var words4 = sjcl.random.randomWords(4, 0);
  this.require(words4.length === 4, "randomWords(4) returns 4 words");

  var words8 = sjcl.random.randomWords(8, 0);
  this.require(words8.length === 8, "randomWords(8) returns 8 words");

  var words16 = sjcl.random.randomWords(16, 0);
  this.require(words16.length === 16, "randomWords(16) returns 16 words");

  cb && cb();
});

new sjcl.test.TestCase("PRNG output varies between calls", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Generate multiple random word sets and verify they're different
  var set1 = sjcl.random.randomWords(4, 0);
  var set2 = sjcl.random.randomWords(4, 0);
  var set3 = sjcl.random.randomWords(4, 0);

  // Convert to strings for comparison
  var str1 = set1.join(',');
  var str2 = set2.join(',');
  var str3 = set3.join(',');

  // All three should be different (probability of collision is negligible)
  this.require(str1 !== str2, "First and second random sets differ");
  this.require(str2 !== str3, "Second and third random sets differ");
  this.require(str1 !== str3, "First and third random sets differ");

  cb && cb();
});

new sjcl.test.TestCase("PRNG output is 32-bit integers", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  var words = sjcl.random.randomWords(100, 0);

  for (var i = 0; i < words.length; i++) {
    // Check that each word is an integer
    this.require(typeof words[i] === 'number', "Word " + i + " is a number");
    this.require(words[i] === (words[i] | 0), "Word " + i + " is an integer");
  }

  cb && cb();
});

new sjcl.test.TestCase("PRNG isReady and getProgress", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Test isReady - the default sjcl.random should be ready
  // (it's seeded at load time from crypto.getRandomValues or crypto.randomBytes)
  var ready = sjcl.random.isReady(0);
  this.require(ready !== sjcl.random._NOT_READY, "Generator should be ready with paranoia 0");

  // Test getProgress
  var progress = sjcl.random.getProgress(0);
  this.require(typeof progress === 'number', "getProgress returns a number");
  this.require(progress >= 0 && progress <= 1, "getProgress returns value between 0 and 1");

  cb && cb();
});

new sjcl.test.TestCase("PRNG addEntropy with number", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Adding entropy should not throw
  try {
    sjcl.random.addEntropy(12345, 10, "test");
    sjcl.random.addEntropy(Date.now(), 2, "test");
    sjcl.random.addEntropy(0, 1, "test");
    sjcl.random.addEntropy(-1, 1, "test");
    this.require(true, "addEntropy with numbers succeeds");
  } catch (e) {
    this.fail("addEntropy with number threw: " + e);
  }

  cb && cb();
});

new sjcl.test.TestCase("PRNG addEntropy with array", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Adding array entropy should not throw
  try {
    sjcl.random.addEntropy([1, 2, 3, 4], 32, "test");
    sjcl.random.addEntropy([0, 0, 0, 0], 1, "test");
    sjcl.random.addEntropy([0xffffffff, 0x12345678], 64, "test");
    this.require(true, "addEntropy with arrays succeeds");
  } catch (e) {
    this.fail("addEntropy with array threw: " + e);
  }

  cb && cb();
});

new sjcl.test.TestCase("PRNG addEntropy with Uint32Array", function (cb) {
  if (!sjcl.random || typeof Uint32Array === 'undefined') {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Adding Uint32Array entropy should not throw
  try {
    var arr = new Uint32Array([1, 2, 3, 4]);
    sjcl.random.addEntropy(arr, 128, "test");
    this.require(true, "addEntropy with Uint32Array succeeds");
  } catch (e) {
    this.fail("addEntropy with Uint32Array threw: " + e);
  }

  cb && cb();
});

new sjcl.test.TestCase("PRNG addEntropy with string", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Adding string entropy should not throw
  try {
    sjcl.random.addEntropy("some random string", 18, "test");
    sjcl.random.addEntropy("", 0, "test");
    sjcl.random.addEntropy("a", 1, "test");
    this.require(true, "addEntropy with strings succeeds");
  } catch (e) {
    this.fail("addEntropy with string threw: " + e);
  }

  cb && cb();
});

new sjcl.test.TestCase("PRNG addEntropy with invalid type throws", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Adding invalid entropy types should throw
  var threw = false;
  try {
    sjcl.random.addEntropy({invalid: "object"}, 10, "test");
  } catch (e) {
    threw = true;
    this.require(e instanceof sjcl.exception.bug, "Throws sjcl.exception.bug");
  }
  this.require(threw, "addEntropy with object throws exception");

  threw = false;
  try {
    sjcl.random.addEntropy(function() {}, 10, "test");
  } catch (e) {
    threw = true;
  }
  this.require(threw, "addEntropy with function throws exception");

  cb && cb();
});

new sjcl.test.TestCase("PRNG addEntropy with array containing non-numbers throws", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  var threw = false;
  try {
    sjcl.random.addEntropy([1, 2, "three", 4], 32, "test");
  } catch (e) {
    threw = true;
    this.require(e instanceof sjcl.exception.bug, "Throws sjcl.exception.bug");
  }
  this.require(threw, "addEntropy with mixed array throws exception");

  cb && cb();
});

new sjcl.test.TestCase("PRNG event listeners", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  var progressCalled = false;
  var progressCallback = function(progress) {
    progressCalled = true;
  };

  // Test addEventListener
  sjcl.random.addEventListener("progress", progressCallback);

  // Add some entropy to trigger progress event
  sjcl.random.addEntropy(Date.now(), 1, "test");

  // Test removeEventListener
  sjcl.random.removeEventListener("progress", progressCallback);

  // The callback may or may not have been called depending on state,
  // but at minimum we verify no exceptions are thrown
  this.require(true, "Event listener add/remove works without error");

  cb && cb();
});

new sjcl.test.TestCase("PRNG setDefaultParanoia", function (cb) {
  if (!sjcl.random) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Store original paranoia
  var originalParanoia = sjcl.random._defaultParanoia;

  // Test setting valid paranoia levels (1-10)
  try {
    sjcl.random.setDefaultParanoia(1);
    sjcl.random.setDefaultParanoia(5);
    sjcl.random.setDefaultParanoia(10);
    this.require(true, "setDefaultParanoia with valid levels works");
  } catch (e) {
    this.fail("setDefaultParanoia threw unexpectedly: " + e);
  }

  // Test that setting paranoia=0 without the special string throws
  var threw = false;
  try {
    sjcl.random.setDefaultParanoia(0);
  } catch (e) {
    threw = true;
    this.require(e instanceof sjcl.exception.invalid, "Throws sjcl.exception.invalid");
  }
  this.require(threw, "setDefaultParanoia(0) without confirmation throws");

  // Test that setting paranoia=0 with the special string works
  try {
    sjcl.random.setDefaultParanoia(0, "Setting paranoia=0 will ruin your security; use it only for testing");
    this.require(true, "setDefaultParanoia(0) with confirmation works");
  } catch (e) {
    this.fail("setDefaultParanoia(0) with confirmation threw: " + e);
  }

  // Restore original paranoia
  sjcl.random.setDefaultParanoia(originalParanoia);

  cb && cb();
});

new sjcl.test.TestCase("PRNG new instance behavior", function (cb) {
  if (!sjcl.prng) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Create a new PRNG instance with high paranoia (requires entropy)
  var prng = new sjcl.prng(6);

  // New instance should not be ready when using paranoia > 0
  // Paranoia levels: [0,48,64,96,128,192,256,384,512,768,1024]
  // Paranoia 1 requires 48 bits, paranoia 6 requires 256 bits
  // isReady returns 0 (_NOT_READY), 1 (_READY), 2 (_REQUIRES_RESEED), or 3 (both)
  // For a new instance with no entropy, isReady should return 0
  var ready = prng.isReady();
  this.require(ready === 0, "New PRNG instance is not ready (isReady returns 0)");

  // getProgress should be 0 for completely unseeded PRNG
  var progress = prng.getProgress();
  this.require(progress === 0, "New PRNG has zero progress");

  // Trying to generate random words with default paranoia should throw
  var threw = false;
  try {
    prng.randomWords(4);
  } catch (e) {
    threw = true;
    this.require(e instanceof sjcl.exception.notReady, "Throws sjcl.exception.notReady");
  }
  this.require(threw, "Unseeded PRNG throws on randomWords");

  cb && cb();
});

new sjcl.test.TestCase("PRNG seeding a new instance", function (cb) {
  if (!sjcl.prng) {
    this.unimplemented();
    cb && cb();
    return;
  }

  // Create a new PRNG instance
  var prng = new sjcl.prng(0); // paranoia 0 for testing
  prng.setDefaultParanoia(0, "Setting paranoia=0 will ruin your security; use it only for testing");

  // Add sufficient entropy to seed it
  for (var i = 0; i < 10; i++) {
    prng.addEntropy([Math.random() * 0x100000000 | 0, Date.now()], 32, "test");
  }

  // Now it should be ready
  var ready = prng.isReady(0);
  this.require(ready !== prng._NOT_READY, "Seeded PRNG is ready");

  // Should be able to generate random words now
  try {
    var words = prng.randomWords(4, 0);
    this.require(words.length === 4, "Seeded PRNG generates random words");
  } catch (e) {
    this.fail("Seeded PRNG threw on randomWords: " + e);
  }

  cb && cb();
});
