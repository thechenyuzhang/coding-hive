const test = require("node:test");
const assert = require("node:assert/strict");
const { recognizedLines, readImage } = require("./scripts.js");

const url = "https://example.org/note.jpg";
const origin = "http://localhost:8000";
const pause = async () => {};
const pending = (location) => ({ ok: true, headers: { get: () => location } });
const success = { recognitionResult: { lines: [{ text: "One" }, { text: "Two" }] } };

test("formatting twice does not mutate the response", () => {
  assert.equal(recognizedLines(success), "One\nTwo");
  assert.equal(recognizedLines(success), "One\nTwo");
  assert.equal(recognizedLines({ recognitionResult: { lines: [] } }), "");
  assert.throws(() => recognizedLines({}), /Missing/);
});

test("send a JSON URL and tolerate a pending poll", async () => {
  let calls = 0;
  const request = async (address, options) => {
    calls++;
    if (calls === 1) {
      assert.equal(options.method, "POST");
      assert.equal(JSON.parse(options.body).url, url);
      return pending("/api/handwriting/job");
    }
    assert.equal(address, origin + "/api/handwriting/job");
    return { ok: true, json: async () => calls === 2 ? { status: "Running" } : success };
  };
  assert.equal(await readImage(url, origin, request, pause), "One\nTwo");
  assert.equal(calls, 3);
});

test("reject a missing or external operation location before polling", async () => {
  for (const location of [null, "https://example.org/api/handwriting/1"]) {
    let calls = 0;
    await assert.rejects(readImage(url, origin, async () => {
      calls++;
      return pending(location);
    }, pause), /operation URL/);
    assert.equal(calls, 1);
  }
});

test("a perpetually pending operation stops after ten polls", async () => {
  let polls = 0;
  const request = async (_, options) => {
    if (options.method) return pending("/api/handwriting/job");
    polls++;
    return { ok: true, json: async () => ({ status: "Running" }) };
  };
  await assert.rejects(readImage(url, origin, request, pause), /ten checks/);
  assert.equal(polls, 10);
});
