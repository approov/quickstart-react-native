/**
 * @format
 */

import { protectionLabel, protectionOf } from '../src/shapes/protection';

test('v1 fills the API key only', () => {
  const p = protectionOf('/v1/shapes', null);
  expect(protectionLabel(p)).toBe(
    'Protection: API key on, Approov off, Signature off',
  );
  expect(p.sentence).toBe(
    'API key only. Anyone who copies the key can call the API.',
  );
});

test('v3 adds Approov', () => {
  const p = protectionOf('/v3/shapes', 'valid');
  expect(protectionLabel(p)).toBe(
    'Protection: API key on, Approov on, Signature off',
  );
});

test('v5 shows a signature only after the API checked a valid one', () => {
  expect(protectionOf('/v5/shapes', null).sentence).toBe(
    'The API also checks request signatures when message signing is on.',
  );
  expect(protectionOf('/v5/shapes', 'valid').signature).toBe(true);
  const off = protectionOf('/v5/shapes', 'not_required');
  expect(off.signature).toBe(false);
  expect(off.sentence).toBe(
    'Message signing is off for this app, so its requests are not signed.',
  );
});

test('another path hides the track and the sentence', () => {
  expect(protectionOf('/v2/shapes', null).sentence).toBe(null);
});
