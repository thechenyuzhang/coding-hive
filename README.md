# Coding Hive · Reading handwriting in two steps

At Coding Hive on February 23, 2019, this demo used the Microsoft Azure Computer Vision API to turn an image URL into handwritten text. The service could accept an image before its transcript was ready. That gap between submission and completion is the main lesson.

![Original Coding Hive demo showing a handwritten image and the recognition result](demo.gif)

## Explore without an account

Open [index.html](index.html) and select **Try example**. The page reads a synthetic two-line response and displays the strings in order.

```text
Coding Hive
February 23, 2019
```

The example uses no API, image download or subscription key. The GIF above preserves the original presentation. The example demonstrates how to display an existing result, with no OCR inference in the browser.

## Trace an asynchronous result

The [client](scripts.js) submits an image URL, waits for an operation address and checks for a result up to ten times. A successful response contains `recognitionResult.lines`. Each line contributes its `text` field once. An empty list and a malformed response produce different outcomes.

Run the [offline tests](scripts.test.js) with Node.js 18 or newer.

```sh
node --test scripts.test.js
```

The tests simulate the request and the clock. They include an operation that never finishes and a response that tries to redirect polling to another origin.

## Optional integration

The live form requires a separate same-origin proxy. This repository includes only the browser client. The proxy must accept `POST /api/handwriting?mode=Handwritten` with a JSON `url` field, return an `Operation-Location` under `/api/handwriting/` and serve the operation status there. The response format reflects the historical API. Current service compatibility is unverified.

Keep provider credentials on the server. A live request shares the image URL with the provider and can incur charges. Use only public images you have permission to process.

[MIT license](LICENSE)
