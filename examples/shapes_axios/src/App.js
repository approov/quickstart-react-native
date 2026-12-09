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
import {
  Button,
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import axios from 'axios';

import { startRequest, useShapesRequests } from './shapes/requests';

// UNCOMMENT IF USING APPROOV
//import { ApproovProvider, ApproovService } from '@approov/approov-service-react-native';

const appTitle = 'Approov Shapes';
const checkTitle = 'check';
const fetchTitle = 'fetch';
const imgAssets = {
  logo: require('./assets/approov_largelogo.png'),
  hello: require('./assets/hello.png'),
  confused: require('./assets/confused.png'),
  Rectangle: require('./assets/rectangle.png'),
  Square: require('./assets/square.png'),
  Triangle: require('./assets/triangle.png'),
  Circle: require('./assets/circle.png'),
};

// API configuration parameters
const api = {
  // the hello endpoint always works
  checkUrl: `https://shapes.approov.io/hello`,

  // COMMENT OUT IF USING APPROOV API PROTECTION
  fetchUrl: `https://shapes.approov.io/v1/shapes`,

  // UNCOMMENT OUT IF USING APPROOV API PROTECTION
  //fetchUrl: `https://shapes.approov.io/v3/shapes`,

  // COMMENT OUT IF USING APPROOV SECRETS PROTECTION
  key: 'yXClypapWNHIifHUWmBIyPFAm',

  // UNCOMMENT IF USING APPROOV SECRETS PROTECTION
  //key: 'shapes_api_key_placeholder',
};

// UNCOMMENT IF USING APPROOV
/*const approovSetup = () => {
  // UNCOMMENT IF USING APPROOV SECRETS PROTECTION
  //ApproovService.addSubstitutionHeader("Api-Key", "");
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

// sends one GET request and reads the body whatever the status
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
  // one request at a time: the state lives in shapes/requests.js
  const { busy, outcome } = useShapesRequests();

  const checkConnection = () =>
    startRequest('hello', api.checkUrl, sendRequest);
  const fetchShape = () => startRequest('shape', api.fetchUrl, sendRequest);

  let result = { shape: 'logo', status: '' };
  if (busy) {
    result = { shape: 'confused', status: 'fetching' };
  } else if (outcome) {
    const shape =
      outcome.graphic === 'hello'
        ? 'hello'
        : outcome.isShape && imgAssets[outcome.title]
        ? outcome.title
        : 'confused';
    const status = [outcome.title, outcome.body, outcome.hint]
      .filter(Boolean)
      .join('\n');
    result = { shape: shape, status: status };
  }

  const mainView = (
    <SafeAreaView style={styles.container}>
      <View style={styles.titleBox}>
        <Text style={styles.title}>{appTitle}</Text>
      </View>
      <View style={styles.shapeBox}>
        <Image style={styles.shape} source={imgAssets[result.shape]} />
      </View>
      <View style={styles.statusBox}>
        <Text style={styles.status}>{result.status}</Text>
      </View>
      <View style={styles.controlsBox}>
        <View style={styles.buttonBar}>
          <Button onPress={checkConnection} title={checkTitle} />
          <Button onPress={fetchShape} title={fetchTitle} />
        </View>
      </View>
    </SafeAreaView>
  );

  // COMMENT IF USING APPROOV
  return (
    <>
      <StatusBar barStyle="dark-content" />
      {mainView}
    </>
  );

  // UNCOMMENT IF USING APPROOV
  /*return (
    <ApproovProvider config="<enter-your-config-string-here>" onInit={approovSetup}>
      <StatusBar barStyle="dark-content" />
      {mainView}
    </ApproovProvider>
  );*/
};

// screen styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: 'white',
    margin: 10,
  },
  titleBox: {
    flex: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
  },
  shapeBox: {
    flex: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shape: {
    resizeMode: 'contain',
    width: '80%',
    height: '80%',
  },
  statusBox: {
    flex: 4,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  status: {
    width: '80%',
    fontSize: 20,
    textAlign: 'center',
  },
  controlsBox: {
    flex: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
  },
  api: {
    fontSize: 16,
    color: 'red',
  },
});

export default App;
