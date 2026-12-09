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

// The one request in flight, and the last result. They live here, outside the
// React tree, so the screen keeps them when React mounts it again, for example
// after a fast refresh or when Approov wraps the app in its provider.

import { useSyncExternalStore } from 'react';
import {
  TIMEOUT_MS,
  fromFailure,
  fromResponse,
  fromTimeout,
  logLine,
  pathOf,
} from './outcome';

let state = {
  // 'hello' or 'shape' while a request is in flight, else null
  busy: null,
  // the outcome of the last request, or null before the first one
  outcome: null,
  // message_signature.install from the last shape response
  installSignature: null,
};
const listeners = new Set();

const update = changes => {
  state = { ...state, ...changes };
  listeners.forEach(listener => listener());
};

const subscribe = listener => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getState = () => state;

// The state for a component; it renders again when the state changes
export const useShapesRequests = () =>
  useSyncExternalStore(subscribe, getState, getState);

// Sends one request with send(url, signal), which resolves to
// {status, body, requestId}. Gives up after TIMEOUT_MS: the signal aborts the
// request, and the result does not wait for it.
export const runRequest = async (hello, url, send) => {
  const controller = new AbortController();
  let timer;
  const timeout = new Promise(resolve => {
    timer = setTimeout(() => {
      controller.abort();
      resolve(fromTimeout());
    }, TIMEOUT_MS);
  });
  const request = (async () => {
    try {
      const response = await send(url, controller.signal);
      return fromResponse(
        hello,
        response.status,
        response.body,
        response.requestId,
      );
    } catch (error) {
      return fromFailure(error);
    }
  })();
  try {
    return await Promise.race([request, timeout]);
  } finally {
    clearTimeout(timer);
  }
};

// Starts a request unless one is in flight. Taps while a request is in flight
// are ignored, and a failed request is never retried. Returns false when the
// tap was ignored.
export const startRequest = (kind, url, send) => {
  if (state.busy) {
    return false;
  }
  update({ busy: kind });
  runRequest(kind === 'hello', url, send).then(outcome => {
    console.log(logLine(pathOf(url), outcome));
    const changes = { busy: null, outcome };
    // only a shape response changes what the meter shows for v5
    if (outcome.isShape) {
      changes.installSignature = outcome.installSignature;
    }
    update(changes);
  });
  return true;
};

// For the tests: back to the state at launch
export const resetRequests = () =>
  update({ busy: null, outcome: null, installSignature: null });
