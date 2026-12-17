# Coding Hive · When is the transcript ready?

A handwriting service can accept an image long before it has text to return. At Coding Hive on February 23, 2019, the demo used Microsoft Azure Computer Vision to walk through that wait.

![Original Coding Hive presentation showing handwriting and the recognition result](demo.gif)

| What to try | What it shows |
| --- | --- |
| Watch the original recording above | The workshop flow from an image URL to recognized handwriting. |
| Open [index.html](index.html) locally and select **Try example** | Two synthetic lines pass through the display code in order. No account, image download or OCR service is needed. |
| Run `node --test scripts.test.js` with Node.js 18+ | A simulated clock lets you see how the client handles an operation that never finishes. |

**Expected text in the offline example**

```text
Coding Hive
February 23, 2019
```

## Follow the wait

```text
Submit image URL → Receive operation address → Poll up to 10 times
                                                     ↓
                                   Read recognitionResult.lines
```

The [client](scripts.js) renders each line’s `text` once. An empty line list is a valid result. A missing list is a malformed response. The [tests](scripts.test.js) also cover attempts to redirect polling to a different origin.

<details>
<summary>Connect a separate recognition proxy</summary>

The live form requires a separate same-origin proxy. This repository includes only the browser client. The proxy must accept `POST /api/handwriting?mode=Handwritten` with a JSON `url` field, return an `Operation-Location` under `/api/handwriting/` and serve the operation status there. The response format reflects the historical API. Current service compatibility is unverified.

Keep provider credentials on the server. A live request shares the image URL with the provider and can incur charges. Use only public images you have permission to process.

</details>

[MIT license](LICENSE)
