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
import axios from 'axios';

import ShapesScreen from './shapes/ShapesScreen';

// UNCOMMENT IF USING APPROOV
//import { ApproovProvider, ApproovService } from '@approov/approov-service-react-native';

// API configuration parameters
const api = {
  // the hello endpoint always works
  helloUrl: 'https://shapes.approov.io/hello',

  // COMMENT OUT IF USING APPROOV API PROTECTION
  shapesUrl: 'https://shapes.approov.io/v1/shapes',

  // UNCOMMENT IF USING APPROOV API PROTECTION
  //shapesUrl: 'https://shapes.approov.io/v3/shapes',

  // UNCOMMENT IF USING APPROOV MESSAGE SIGNING
  //shapesUrl: 'https://shapes.approov.io/v5/shapes',

  // COMMENT OUT IF USING APPROOV SECRETS PROTECTION
  key: 'yXClypapWNHIifHUWmBIyPFAm',

  // UNCOMMENT IF USING APPROOV SECRETS PROTECTION
  //key: 'shapes_api_key_placeholder',
};

// UNCOMMENT IF USING APPROOV
// runs after each successful Approov initialization, which resets these settings
/*const approovSetup = () => {
  // UNCOMMENT IF USING APPROOV SECRETS PROTECTION
  //ApproovService.addSubstitutionHeader('Api-Key', '');

  // UNCOMMENT IF USING APPROOV MESSAGE SIGNING
  //ApproovService.setServiceMutatorType(ApproovService.MutatorPreset.PROCEED_IF_UNAVAILABLE);
};*/

// the quickstart sends this header on every request, so the Shapes API can
// count each step of the quickstart
const QUICKSTART_ID = 'quickstart-react-native/shapes_axios';

// headers included in every request
const headers = {
  'Api-Key': api.key,
  'X-Approov-Quickstart': QUICKSTART_ID,
};

// create an axios instance that gives the body as text whatever the status
const shapesService = axios.create({
  headers: headers,
  responseType: 'text',
  transformResponse: [data => data],
  validateStatus: () => true,
});

// sends one GET request with axios and reads the body whatever the status
const sendRequest = async (url, signal) => {
  const response = await shapesService.get(url, { signal: signal });
  return {
    status: response.status,
    body: response.data,
    requestId: response.headers['x-request-id'],
  };
};

// define App screen
const App = () => {
  const mainView = (
    <ShapesScreen
      title="Shapes"
      subtitle="React Native · axios"
      helloUrl={api.helloUrl}
      shapesUrl={api.shapesUrl}
      send={sendRequest}
    />
  );

  // COMMENT IF USING APPROOV
  return mainView;

  // UNCOMMENT IF USING APPROOV
  /*return (
    <ApproovProvider config="<enter-your-config-string-here>" onInitialized={approovSetup}>
      {mainView}
    </ApproovProvider>
  );*/
};

export default App;
