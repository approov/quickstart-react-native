/**
 * @format
 */

import {
  Graphic,
  Tone,
  fromFailure,
  fromResponse,
  fromTimeout,
  logLine,
  pathOf,
} from '../src/shapes/outcome';

const ID = '6e91b433-a320-444d-99fb-31a61410ed39';

test('path ignores the host, query and a trailing slash', () => {
  expect(pathOf('https://shapes.approov.io/v3/shapes/')).toBe('/v3/shapes');
  expect(pathOf('https://shapes.approov.io/v1/shapes?x=1')).toBe('/v1/shapes');
  expect(pathOf('http://10.0.2.2:8077/v5/shapes')).toBe('/v5/shapes');
  expect(pathOf('https://shapes.approov.io')).toBe('/');
});

test('hello 2xx is Connected, with any body', () => {
  const o = fromResponse(true, 200, 'Hello, World!', null);
  expect(o.graphic).toBe(Graphic.HELLO);
  expect(o.pill).toBe('200');
  expect(o.tone).toBe(Tone.OK);
  expect(o.title).toBe('Connected');
  expect(o.body).toBe('The app reached shapes.approov.io.');
  expect(o.isShape).toBe(false);
});

test('a shape shows its name and the server status', () => {
  const body = JSON.stringify({
    shape: 'Circle',
    status: 'Circle (approoved and api key valid)',
    message_signature: { install: 'valid' },
  });
  const o = fromResponse(false, 200, body, ID);
  expect(o.graphic).toBe(Graphic.CIRCLE);
  expect(o.title).toBe('Circle');
  expect(o.body).toBe('Circle (approoved and api key valid)');
  expect(o.requestId).toBe(ID);
  expect(o.isShape).toBe(true);
  expect(o.installSignature).toBe('valid');
});

test('an unknown shape shows the value as sent', () => {
  const o = fromResponse(false, 200, '{"shape":"Hexagon"}', null);
  expect(o.graphic).toBe(Graphic.IDLE);
  expect(o.title).toBe('Hexagon');
  expect(o.body).toBe('Unknown shape');
});

test('a rejection reads the error object', () => {
  const body = JSON.stringify({
    status: 'missing approov token',
    error: {
      stage: 'approov',
      code: 'token_missing',
      reason: 'the request has no Approov-Token header',
      hint: 'Add the service layer.',
      request_id: ID,
    },
  });
  const o = fromResponse(false, 400, body, 'other-id');
  expect(o.graphic).toBe(Graphic.REJECTED);
  expect(o.pill).toBe('400');
  expect(o.tone).toBe(Tone.ERROR);
  expect(o.code).toBe('token_missing');
  expect(o.title).toBe('The request has no Approov-Token header');
  expect(o.hint).toBe('Add the service layer.');
  expect(o.requestId).toBe(ID);
  expect(logLine('/v3/shapes', o)).toBe(
    `Shapes GET /v3/shapes 400 token_missing ${ID}`,
  );
});

test('a rejection without an error object uses status and the header ID', () => {
  const o = fromResponse(false, 401, '{"status":"invalid api key"}', ID);
  expect(o.title).toBe('invalid api key');
  expect(o.code).toBe(null);
  expect(o.hint).toMatch(/^Check that the URL is https:\/\/shapes.approov.io/);
  expect(o.requestId).toBe(ID);
});

test('a body that is not JSON counts as having no error object', () => {
  const o = fromResponse(false, 403, '<html>Forbidden</html>', null);
  expect(o.title).toBe('Request rejected');
  expect(o.requestId).toBe(null);
  expect(logLine('/v1/shapes', o)).toBe('Shapes GET /v1/shapes 403 - -');
});

test('a 5xx is a server failure', () => {
  const o = fromResponse(false, 503, '', ID);
  expect(o.title).toBe('The server failed');
  expect(o.hint).toBe(
    'Try again. If it keeps failing, send the request ID to Approov support.',
  );
});

test('no response shows the error message as sent', () => {
  const o = fromFailure(new TypeError('Network request failed'));
  expect(o.graphic).toBe(Graphic.OFFLINE);
  expect(o.pill).toBe('No response');
  expect(o.tone).toBe(Tone.NETWORK);
  expect(o.title).toBe("Couldn't reach the server");
  expect(o.body).toBe('Network request failed');
  expect(logLine('/v1/shapes', o)).toBe(
    'Shapes GET /v1/shapes no-response - -',
  );
});

test('a timeout says 15 seconds', () => {
  expect(fromTimeout().body).toBe('The request timed out after 15 seconds.');
});
