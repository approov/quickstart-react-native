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

// *** STEP 5: UNCOMMENT THE LINE BELOW TO ADD APPROOV ***
//import { ApproovProvider, ApproovService } from '@approov/approov-service-react-native';

// API configuration parameters
const api = {
  // the hello endpoint always works
  helloUrl: 'https://shapes.approov.io/hello',

  // STEP 7: change v1 to v3. STEP 8: change v3 to v5. STEP 9: change back to v1.
  shapesUrl: 'https://shapes.approov.io/v1/shapes',

  // STEP 9: replace the API key with shapes_api_key_placeholder
  key: 'yXClypapWNHIifHUWmBIyPFAm',
};

// *** STEP 5: UNCOMMENT THE FUNCTION BELOW ***
// It runs after each successful Approov initialization, which resets these settings.
/*const approovSetup = () => {
  // *** STEP 8: UNCOMMENT THE LINE BELOW TO SIGN EACH REQUEST ***
  //ApproovService.setServiceMutatorType(ApproovService.MutatorPreset.PROCEED_IF_UNAVAILABLE);

  // *** STEP 9: UNCOMMENT THE LINE BELOW TO PROTECT THE API KEY ***
  //ApproovService.addSubstitutionHeader('Api-Key', '');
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

  // *** STEP 5: COMMENT OUT THE LINE BELOW ***
  return mainView;

  // *** STEP 5: UNCOMMENT THE LINES BELOW AND ADD YOUR CONFIG STRING ***
  /*return (
    <ApproovProvider config="<enter-your-config-string-here>" onInitialized={approovSetup}>
      {mainView}
    </ApproovProvider>
  );*/
};

export default App;
