"use strict";

const sample = {
  status: "Succeeded",
  recognitionResult: { lines: [{ text: "Coding Hive" }, { text: "February 23, 2019" }] },
};

function recognizedLines(response) {
  const lines = response?.recognitionResult?.lines;
  if (!Array.isArray(lines) || lines.some((line) => typeof line?.text !== "string")) {
    throw new Error("Missing recognition data.");
  }
  return lines.map((line) => line.text).join("\n");
}

async function readImage(input, origin, request, pause) {
  const image = new URL(input);
  if (image.protocol !== "https:" || image.username || image.password) {
    throw new Error("Use a public HTTPS image URL without credentials.");
  }
  // The proxy handles provider authentication and rewrites Operation-Location.
  const response = await request("/api/handwriting?mode=Handwritten", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: image.href }),
    redirect: "error",
  });
  if (!response.ok) throw new Error("Could not submit the image. Check the proxy setup.");
  const location = response.headers.get("Operation-Location");
  if (!location) throw new Error("The proxy omitted the operation URL.");
  const operation = new URL(location, origin);
  if (operation.origin !== origin || !operation.pathname.startsWith("/api/handwriting/")) {
    throw new Error("Unexpected operation URL.");
  }
  for (let attempt = 0; attempt < 10; attempt++) {
    await pause(1000);
    const poll = await request(operation.href, { redirect: "error" });
    if (!poll.ok) throw new Error("Could not retrieve the result.");
    const result = await poll.json();
    const status = result.status?.toLowerCase();
    if (status === "running" || status === "notstarted") continue;
    if (status === "failed") throw new Error("Recognition failed.");
    return recognizedLines(result);
  }
  throw new Error("Recognition is still pending after ten checks.");
}

if (typeof module !== "undefined") module.exports = { recognizedLines, readImage };

if (typeof document !== "undefined") {
  const form = document.getElementById("read-form");
  const example = document.getElementById("example");
  const output = document.getElementById("responseTextArea");
  const status = document.getElementById("status");
  const source = document.getElementById("sourceImage");
  document.getElementById("sample").textContent = JSON.stringify(sample, null, 2);

  example.addEventListener("click", () => {
    source.hidden = true;
    output.value = recognizedLines(sample);
    status.textContent = "Example complete. No image was submitted.";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = form.querySelector("button");
    if (submit.disabled) return;
    const input = document.getElementById("inputImage").value.trim();
    submit.disabled = example.disabled = true;
    source.hidden = true;
    output.value = "";
    status.textContent = "Waiting for recognition…";
    try {
      output.value = await readImage(input, window.location.origin, fetch,
        (ms) => new Promise((resolve) => setTimeout(resolve, ms)));
      source.src = input;
      source.hidden = false;
      status.textContent = output.value ? "Recognition complete." : "No text found.";
    } catch (error) {
      status.textContent = error.message;
    } finally {
      submit.disabled = example.disabled = false;
    }
  });
}
