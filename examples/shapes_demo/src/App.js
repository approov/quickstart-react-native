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

import React from 'react';
import { NativeModules } from 'react-native';

import ShapesScreen from './shapes/ShapesScreen';

// determine which API to use: the Approov protected one once the Approov
// package is installed
const api = NativeModules.ApproovService
  ? {
      msg: 'Approov installed',
      version: 'Approov protected API (v3)',
      helloUrl: 'https://shapes.approov.io/hello',
      shapesUrl: 'https://shapes.approov.io/v3/shapes',
      key: 'yXClypapWNHIifHUWmBIyPFAm',
    }
  : {
      msg: 'Approov not installed',
      version: 'initial API (v1)',
      helloUrl: 'https://shapes.approov.io/hello',
      shapesUrl: 'https://shapes.approov.io/v1/shapes',
      key: 'yXClypapWNHIifHUWmBIyPFAm',
    };
console.log(`${api.msg}, using ${api.version}`);

// initialize Approov if it is installed. Note that this demo uses direct
// initialization via ApproovService rather than using ApproovProvider. In
// general we do not recommend this.
// PROVIDE YOUR APPROOV CONFIGURATION BELOW
if (NativeModules.ApproovService) {
  NativeModules.ApproovService.initialize('<enter-your-config-string-here>')
    .then(() => {
      console.log('Approov initialized');
    })
    .catch(error => {
      console.log(`Approov initialization error: ${error.message}`);
    });
}

// the quickstart sends this header on every request, so the Shapes API can
// count each step of the quickstart
const QUICKSTART_ID = 'quickstart-react-native/shapes_demo';

// headers included in every request
const headers = {
  'Api-Key': api.key,
  'X-Approov-Quickstart': QUICKSTART_ID,
};

// sends one GET request with fetch and reads the body whatever the status
const sendRequest = async (url, signal) => {
  const response = await fetch(url, { headers: headers, signal: signal });
  return {
    status: response.status,
    body: await response.text(),
    requestId: response.headers.get('X-Request-ID'),
  };
};

// define App screen
const App = () => (
  <ShapesScreen
    title="Shapes"
    subtitle="React Native · fetch"
    helloUrl={api.helloUrl}
    shapesUrl={api.shapesUrl}
    send={sendRequest}
  />
);

export default App;
