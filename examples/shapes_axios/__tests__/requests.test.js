/**
 * @format
 */

import {
  resetRequests,
  runRequest,
  startRequest,
  useShapesRequests,
} from '../src/shapes/requests';
import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

const SHAPE = JSON.stringify({
  shape: 'Square',
  status: 'Square',
  message_signature: { install: 'valid' },
});

beforeEach(() => {
  resetRequests();
  jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('a request that hangs times out after 15 seconds', async () => {
  jest.useFakeTimers();
  let aborted = false;
  const send = (url, signal) =>
    new Promise(() => {
      signal.addEventListener('abort', () => {
        aborted = true;
      });
    });
  const result = runRequest(false, 'https://shapes.approov.io/v1/shapes', send);
  jest.advanceTimersByTime(14999);
  await Promise.resolve();
  expect(aborted).toBe(false);
  jest.advanceTimersByTime(1);
  const outcome = await result;
  expect(aborted).toBe(true);
  expect(outcome.body).toBe('The request timed out after 15 seconds.');
  expect(outcome.logStatus).toBe('no-response');
});

test('taps while a request is in flight are ignored', async () => {
  let finish;
  const send = jest.fn(
    () =>
      new Promise(
        resolve => (finish = () => resolve({ status: 200, body: SHAPE })),
      ),
  );
  expect(
    startRequest('shape', 'https://shapes.approov.io/v5/shapes', send),
  ).toBe(true);
  expect(
    startRequest('shape', 'https://shapes.approov.io/v5/shapes', send),
  ).toBe(false);
  expect(startRequest('hello', 'https://shapes.approov.io/hello', send)).toBe(
    false,
  );
  expect(send).toHaveBeenCalledTimes(1);
  finish();
  await new Promise(resolve => setTimeout(resolve, 0));
  expect(console.log).toHaveBeenCalledWith('Shapes GET /v5/shapes 200 - -');
  expect(startRequest('hello', 'https://shapes.approov.io/hello', send)).toBe(
    true,
  );
  finish();
  await new Promise(resolve => setTimeout(resolve, 0));
});

test('a screen mounted again keeps the request in flight and gets its result', async () => {
  let finish;
  const send = () =>
    new Promise(
      resolve => (finish = () => resolve({ status: 200, body: SHAPE })),
    );
  const seen = [];
  const Probe = () => {
    const state = useShapesRequests();
    seen.push(state);
    return null;
  };
  let first;
  await ReactTestRenderer.act(() => {
    first = ReactTestRenderer.create(<Probe />);
  });
  startRequest('shape', 'https://shapes.approov.io/v5/shapes', send);
  await ReactTestRenderer.act(() => first.unmount());
  let second;
  await ReactTestRenderer.act(() => {
    second = ReactTestRenderer.create(<Probe />);
  });
  expect(seen[seen.length - 1].busy).toBe('shape');
  await ReactTestRenderer.act(async () => {
    finish();
    await new Promise(resolve => setTimeout(resolve, 0));
  });
  const last = seen[seen.length - 1];
  expect(last.busy).toBe(null);
  expect(last.outcome.title).toBe('Square');
  expect(last.installSignature).toBe('valid');
  second.unmount();
});

test('only a shape response changes the install signature', async () => {
  const reply = (status, body) => () => Promise.resolve({ status, body });
  let state;
  const Probe = () => {
    state = useShapesRequests();
    return null;
  };
  let probe;
  await ReactTestRenderer.act(() => {
    probe = ReactTestRenderer.create(<Probe />);
  });
  const settle = async () =>
    ReactTestRenderer.act(() => new Promise(resolve => setTimeout(resolve, 0)));
  startRequest(
    'shape',
    'https://shapes.approov.io/v5/shapes',
    reply(200, SHAPE),
  );
  await settle();
  expect(state.installSignature).toBe('valid');
  startRequest(
    'shape',
    'https://shapes.approov.io/v5/shapes',
    reply(400, '{"error":{"code":"x"}}'),
  );
  await settle();
  expect(state.installSignature).toBe('valid');
  startRequest('hello', 'https://shapes.approov.io/hello', reply(200, 'hi'));
  await settle();
  expect(state.installSignature).toBe('valid');
  await ReactTestRenderer.act(() => probe.unmount());
});
