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

// The checks a request to the shapes URL faces or passed. The level comes
// from the URL path, so changing the URL in App.js, as the tutorial does,
// updates the meter. sentence is null for a path that is not v1, v3 or v5.

const level = (apiKey, approov, signature, sentence) => ({
  apiKey,
  approov,
  signature,
  sentence,
});

// path: the shapes URL path without a trailing slash. installSignature:
// message_signature.install from the last shape response. v5 shows a
// signature only after the API said it checked a valid one.
export const protectionOf = (path, installSignature) => {
  switch (path) {
    case '/v1/shapes':
      return level(
        true,
        false,
        false,
        'API key only. Anyone who copies the key can call the API.',
      );
    case '/v3/shapes':
      return level(
        true,
        true,
        false,
        'Only the genuine app on a safe device gets a shape.',
      );
    case '/v5/shapes':
      if (installSignature === 'valid') {
        return level(
          true,
          true,
          true,
          'Each request is also signed by this app install.',
        );
      }
      if (installSignature === 'not_required') {
        return level(
          true,
          true,
          false,
          'Message signing is off for this app, so its requests are not signed.',
        );
      }
      return level(
        true,
        true,
        false,
        'The API also checks request signatures when message signing is on.',
      );
    default:
      return level(false, false, false, null);
  }
};

const onOff = on => (on ? 'on' : 'off');

// The one label screen readers hear
export const protectionLabel = p =>
  `Protection: API key ${onOff(p.apiKey)}, Approov ${onOff(
    p.approov,
  )}, Signature ${onOff(p.signature)}`;
