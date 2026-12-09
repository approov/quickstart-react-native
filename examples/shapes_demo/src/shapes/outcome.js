/*
 * MIT License
 *
 * Copyright (c) 2016-present, CriticalBlue Ltd.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
 * associated documentation files (the "Software"), to deal in the Software without restriction,
 * including without limitation the rights to use, copy, modify, merge, publish, distribute,
 * sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies or
 * substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
 * NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
 * DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT
 * OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */

// What the app shows after one request: the stage graphic and the result card.
// This file has no UI, so the Jest tests in __tests__ run it as it is.

// Each request gives up after this many seconds
export const TIMEOUT_SECONDS = 15;
export const TIMEOUT_MS = TIMEOUT_SECONDS * 1000;

// The colour of the status pill: 2xx, 4xx and 5xx, or no response
export const Tone = { OK: 'ok', ERROR: 'error', NETWORK: 'network' };

// The graphic on the stage
export const Graphic = {
  IDLE: 'idle',
  HELLO: 'hello',
  CIRCLE: 'circle',
  SQUARE: 'square',
  TRIANGLE: 'triangle',
  RECTANGLE: 'rectangle',
  REJECTED: 'rejected',
  OFFLINE: 'offline',
};

const HINT_NO_ERROR =
  'Check that the URL is https://shapes.approov.io and nothing between the app and the API blocks the request.';
const HINT_SERVER =
  'Try again. If it keeps failing, send the request ID to Approov support.';
const HINT_NO_RESPONSE =
  'Check that the device is online and the URL is https://shapes.approov.io. A proxy can also cause this.';

// The path of a URL without a trailing slash, for example "/v3/shapes"
export const pathOf = url => {
  const path = String(url)
    .replace(/^[a-z][a-z0-9+.-]*:\/\/[^/?#]*/i, '')
    .split(/[?#]/)[0]
    .replace(/\/+$/, '');
  return path === '' ? '/' : path;
};

// A body that is not a JSON object counts as having no error object
const parseObject = body => {
  if (typeof body !== 'string' || body.trim() === '') {
    return null;
  }
  try {
    const json = JSON.parse(body);
    return json !== null && typeof json === 'object' && !Array.isArray(json)
      ? json
      : null;
  } catch (e) {
    return null;
  }
};

// A non-empty string field of a JSON object, or null
const text = (object, name) => {
  const value = object ? object[name] : null;
  return typeof value === 'string' && value !== '' ? value : null;
};

const capitalise = value => value.charAt(0).toUpperCase() + value.slice(1);

const SHAPES = {
  circle: Graphic.CIRCLE,
  square: Graphic.SQUARE,
  triangle: Graphic.TRIANGLE,
  rectangle: Graphic.RECTANGLE,
};

const outcome = fields => ({
  code: null,
  body: null,
  hint: null,
  requestId: null,
  isShape: false,
  installSignature: null,
  ...fields,
});

// Turns a response from the Shapes API into an outcome. The body is read
// whatever the status: shape, status and message_signature on success, and
// the error object on a rejection. The request ID comes from error.request_id,
// or else from the X-Request-ID response header.
export const fromResponse = (hello, status, body, requestIdHeader) => {
  const json = parseObject(body);
  const error =
    json && json.error !== null && typeof json.error === 'object'
      ? json.error
      : null;
  const requestId =
    text(error, 'request_id') ||
    (typeof requestIdHeader === 'string' && requestIdHeader.trim() !== ''
      ? requestIdHeader.trim()
      : null);
  const pill = String(status);
  const common = { pill, requestId, logStatus: pill };

  if (status >= 200 && status <= 299) {
    if (hello) {
      return outcome({
        ...common,
        graphic: Graphic.HELLO,
        tone: Tone.OK,
        title: 'Connected',
        body: 'The app reached shapes.approov.io.',
      });
    }
    const shape = text(json, 'shape');
    const signature = json ? json.message_signature : null;
    const installSignature =
      signature && typeof signature === 'object'
        ? text(signature, 'install')
        : null;
    const graphic = shape ? SHAPES[shape.toLowerCase()] : null;
    if (graphic) {
      return outcome({
        ...common,
        graphic,
        tone: Tone.OK,
        title: shape,
        body: text(json, 'status'),
        isShape: true,
        installSignature,
      });
    }
    return outcome({
      ...common,
      graphic: Graphic.IDLE,
      tone: Tone.OK,
      title: shape || 'Unknown shape',
      body: shape ? 'Unknown shape' : null,
      isShape: true,
      installSignature,
    });
  }

  if (status >= 500) {
    return outcome({
      ...common,
      graphic: Graphic.REJECTED,
      tone: Tone.ERROR,
      title: 'The server failed',
      code: text(error, 'code'),
      hint: HINT_SERVER,
    });
  }

  if (error) {
    const reason = text(error, 'reason');
    return outcome({
      ...common,
      graphic: Graphic.REJECTED,
      tone: Tone.ERROR,
      title: reason ? capitalise(reason) : 'Request rejected',
      code: text(error, 'code'),
      hint: text(error, 'hint'),
    });
  }
  return outcome({
    ...common,
    graphic: Graphic.REJECTED,
    tone: Tone.ERROR,
    title: text(json, 'status') || 'Request rejected',
    hint: HINT_NO_ERROR,
  });
};

// A request that got no response. In React Native, fetch and axios report an
// Approov error as a plain network failure, so this covers those too: the
// message is shown as sent.
export const fromFailure = error => {
  const message =
    error && typeof error.message === 'string' && error.message !== ''
      ? error.message
      : String(error);
  return outcome({
    graphic: Graphic.OFFLINE,
    pill: 'No response',
    tone: Tone.NETWORK,
    title: "Couldn't reach the server",
    body: message,
    hint: HINT_NO_RESPONSE,
    logStatus: 'no-response',
  });
};

// A request that got no response within TIMEOUT_SECONDS
export const fromTimeout = () => ({
  ...fromFailure(null),
  body: `The request timed out after ${TIMEOUT_SECONDS} seconds.`,
});

// The log line developers paste into support tickets, for example
// "Shapes GET /v3/shapes 400 token_missing 6e91b433-a320-444d-99fb-31a61410ed39"
export const logLine = (path, result) =>
  `Shapes GET ${path} ${result.logStatus} ${result.code || '-'} ${
    result.requestId || '-'
  }`;
