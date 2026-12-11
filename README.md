# Approov Tutorial: React Native

**This tutorial is for React Native apps on Android and iOS that make their API calls with `fetch` or [axios](https://axios-http.com/).** It adds Approov to a sample app with the [Approov React Native package](https://github.com/approov/approov-service-react-native). Using another framework or networking library? See the [other quickstarts](https://approov.io/resource/quickstarts/).

The sample app, Shapes, asks an API for a random shape. Right now, anyone who copies the app's API key gets a shape too. **After this tutorial, only your app does.**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/how-it-works-dark.svg">
  <img alt="Now the Shapes app and anyone with a copied API key both get a shape. After this tutorial the app proves to the Approov cloud that it is genuine, gets a token and sends it with a signed request, so a copied key is rejected." src="readme-images/how-it-works-light.svg">
</picture>

## How the React Native package works

You don't change your networking code. `ApproovProvider` starts Approov when your app starts. From then on, the package adds what Approov needs to each `fetch` or axios request, inside React Native's native networking. In this tutorial that is the `ApproovProvider` block, in step 5.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/package-dark.svg">
  <img alt="Your code sends requests with fetch or axios, as before. React Native sends them through its native HTTP client: OkHttp on Android and URLSession on iOS. Once ApproovProvider has started Approov, the Approov service layer in that client adds the Approov token, fills in secure strings, signs the request if you turn it on, and checks the connection goes to the real API. The service layer uses the Approov SDK, which talks to the Approov cloud." src="readme-images/package-light.svg">
</picture>

To add Approov to your own app later, follow the [package README](https://github.com/approov/approov-service-react-native).

## What you will do

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/journey-dark.svg">
  <img alt="What the API checks as you go: API key only at step 1, an Approov token from step 7, a signature from step 8, and at step 9 the API key is delivered at runtime as a secure string." src="readme-images/journey-light.svg">
</picture>

Nine steps, about 20 minutes. Each line of code you change is marked with a `STEP` comment and its number.

## Before you start

* An Approov account. Your **config string** is in your onboarding email.
* The [Approov CLI](https://docs.approov.io/getting-started/cli-installation/), signed in. Step 9 needs an admin role.
* A [React Native development environment](https://reactnative.dev/docs/set-up-your-environment) for React Native 0.87, with Node.js 22.11 or later and [Yarn 1](https://classic.yarnpkg.com/).
* For Android: an emulator or phone with Android 7.0 (API 24) or later.
* For iOS: Xcode, [CocoaPods](https://cocoapods.org/), and a simulator or iPhone with iOS 15.1 or later.
* This repo:

    ```sh
    git clone https://github.com/approov/quickstart-react-native.git
    ```

## Run it

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-1-dark.svg">
  <img alt="Step 1 of 9, run it. Changes: run the app." src="readme-images/step-1-light.svg">
</picture>

### Run the app

In a terminal, install the app's packages:

```sh
cd quickstart-react-native/examples/shapes_fetch
yarn install
```

Then build and run it:

```sh
yarn android                           # Android
(cd ios && pod install) && yarn ios    # iOS
```

Tap **Get shape**.

<img src="readme-images/shapes-good.png" width="240" alt="The Shapes app on iOS showing a triangle, with only the API key segment of the protection meter filled">

The meter at the top shows what the API checks. Right now it checks only an API key, and the key is inside the app. **Anyone who copies the key gets a shape too.**

<details>
<summary>What else is on the screen</summary>

* **Say hello** checks that the app can reach `https://shapes.approov.io/hello`.
* When a request fails, the card under the shape says why and what to check.
* Each result is also logged, for example `Shapes GET /v3/shapes 400 token_missing <request ID>`. On Android, see it with `adb logcat -s ReactNativeJS`. On iOS, search for `Shapes GET` in the Console app. Include that line if you contact Approov support.
* Each request sends `X-Approov-Quickstart: quickstart-react-native/shapes_fetch`, so the Shapes API can count how many people reach each step.
* `examples/shapes_axios` is the same app with axios. Every step in this tutorial works the same there.
</details>

## Set up Approov

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/part-setup-dark.svg">
  <img alt="You change package.json, Podfile and App.js, and run approov api -add and approov appsigncert -add in the terminal, so the Approov cloud knows your API and your app." src="readme-images/part-setup-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-2-dark.svg">
  <img alt="Step 2 of 9, set up Approov. Changes: terminal, Podfile." src="readme-images/step-2-light.svg">
</picture>

### Add the package

In the `shapes_fetch` folder, run:

```sh
yarn add @approov/approov-service-react-native@3.7.0
```

For iOS, also add the Approov iOS SDK. In `ios/Podfile`, uncomment the `STEP 2` line:

```ruby
  pod 'approov-ios-sdk', :git => 'https://github.com/approov/approov-ios-sdk.git', :tag => '3.7.0'
```

Then install the pods:

```sh
(cd ios && pod install)
```

<details>
<summary>Why the Podfile line</summary>

The package needs Approov iOS SDK 3.7.0, which is not on the CocoaPods trunk, so the pod comes from GitHub. On Android, Gradle downloads the Approov SDK by itself. Don't worry if `pod install` warns about duplicate UUIDs.
</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-3-dark.svg">
  <img alt="Step 3 of 9, set up Approov. Changes: terminal." src="readme-images/step-3-light.svg">
</picture>

### Tell Approov about the API

```sh
approov api -add shapes.approov.io
```

<details>
<summary>Why</summary>

The package adds an Approov token only to requests to domains you add here. Approov signs tokens for `shapes.approov.io` with a key the Shapes API knows, so the API can check them.
</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-4-dark.svg">
  <img alt="Step 4 of 9, set up Approov. Changes: terminal." src="readme-images/step-4-light.svg">
</picture>

### Register your debug build

**Android:** in the `shapes_fetch` folder, run:

```sh
approov appsigncert -add android/app/debug.keystore -storePassword android -autoReg -dev
```

React Native signs debug builds with this keystore, not with `~/.android/debug.keystore`. **The change takes up to 30 seconds to arrive**, so carry on with step 5.

**iOS simulator:** apps on the simulator are not signed, so there is no certificate to register. In step 6 you tell Approov to pass your simulator instead.

<details>
<summary>Why, and what if it fails</summary>

Approov gives a valid token only to an app signed with a certificate you registered. `-dev` marks it as a [development certificate](https://docs.approov.io/operations/app-signing-certificates/development-and-testing/), so the app also passes on an emulator and under the debugger. Every new React Native project has this same debug keystore, so never sign a release with it, and never use `-dev` for your release certificate.

If this keystore is already registered without `-dev`, the command fails. Find its fingerprint with `approov appsigncert -list`, remove it with `approov appsigncert -remove <fingerprint>`, and add it again.

On an iPhone, register your Apple development certificate instead. See [add app signing certificates](https://docs.approov.io/getting-started/add-app-signing-certificates/).
</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-5-dark.svg">
  <img alt="Step 5 of 9, set up Approov. Changes: App.js." src="readme-images/step-5-light.svg">
</picture>

### Start Approov when the app starts

In `src/App.js`, make the four `STEP 5` changes:

1. Uncomment the import.
2. Uncomment the `approovSetup` function: remove the `/*` and `*/` around it. Leave the lines inside it commented for now.
3. Comment out `return mainView;`.
4. Uncomment the `ApproovProvider` block under it: remove the `/*` and `*/` around it. Replace `<enter-your-config-string-here>` with your config string.

```jsx
import { ApproovProvider, ApproovService } from '@approov/approov-service-react-native';
...
  return (
    <ApproovProvider config="<enter-your-config-string-here>" onInitialized={approovSetup}>
      {mainView}
    </ApproovProvider>
  );
```

The config string tells the Approov SDK which account your app belongs to, and holds that account's public key. It looks like `#123456#K/XPlLtfcwnWkzv99Wj5VmAxo4CrU267J1KlQyoz8Qo=`. It is not a secret. If you can't find it, run `approov sdk -getConfigString`.

<details>
<summary>What ApproovProvider does</summary>

`ApproovProvider` initializes Approov when the app starts, then calls `approovSetup`. Initialization resets settings such as request signing and secure string headers, so they go in `approovSetup`. You fill it in during steps 8 and 9.

A request sent before initialization finishes goes out without an Approov token. In this app you tap a button first, so that does not happen. In your own app, wait for Approov to be ready, as the [package README](https://github.com/approov/approov-service-react-native#initializing-approov) explains.
</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-6-dark.svg">
  <img alt="Step 6 of 9, set up Approov. Changes: run the app, terminal." src="readme-images/step-6-light.svg">
</picture>

### Build the app with Approov

The package has native code, so build the app again. Reloading in Metro is not enough.

```sh
yarn android    # Android
yarn ios        # iOS
```

Tap **Get shape**. You still get a shape, because the app still calls `v1`, which checks only the API key. But the request now goes through Approov, which adds a token.

**iOS simulator:** tell Approov to pass the device that fetched a token most recently, which is your simulator. Then wait 30 seconds before step 7.

```sh
approov forcepass -addDevice latest
```

<details>
<summary>What the package does with each request</summary>

For each request to a domain you added in step 3, it:

* fetches an Approov token and sends it in the `Approov-Token` header
* checks that the connection goes to the real API, using Approov's [Managed Trust Roots](https://docs.approov.io/security-configuration/dynamic-pinning/#managed-trust-roots), so a proxy can't read or change the request

**Say hello** goes to the same domain, so it gets a token too. `/hello` does not check it.
</details>

## Prove it's your app

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/part-token-dark.svg">
  <img alt="The app proves to the Approov cloud that it is genuine and gets a token. Its request carries the API key, the Approov token and a signature, and the Shapes API checks all three." src="readme-images/part-token-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-7-dark.svg">
  <img alt="Step 7 of 9, prove it's your app. Changes: App.js, run the app." src="readme-images/step-7-light.svg">
</picture>

### Check the Approov token

In `src/App.js`, change `v1` to `v3` in `shapesUrl`:

```js
  shapesUrl: 'https://shapes.approov.io/v3/shapes',
```

Save the file, then press `r` in the Metro terminal to reload the app. Tap **Get shape**. You should see:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/meter-v3-dark.svg">
  <img alt="Protection meter with API key and Approov on, Signature off" src="readme-images/meter-v3-light.svg">
</picture>

**A copied key is no longer enough.** The v3 endpoint also needs a valid Approov token, and only your app, on a device that passed Approov's checks, gets one. No shape? See [If you don't get a shape](#if-you-dont-get-a-shape).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-8-dark.svg">
  <img alt="Step 8 of 9, prove it's your app. Changes: App.js, terminal, run the app." src="readme-images/step-8-light.svg">
</picture>

### Sign each request

1. In `src/App.js`, uncomment the `STEP 8` line in `approovSetup`:

    ```js
      ApproovService.setServiceMutatorType(ApproovService.MutatorPreset.PROCEED_IF_UNAVAILABLE);
    ```

2. Put each app install's public key in its token, so the API can check signatures:

    ```sh
    approov policy -setInstallPubKey on
    ```

3. In `src/App.js`, change `v3` to `v5` in `shapesUrl`.

Save the file, then press `r` in the Metro terminal to reload the app. Tap **Get shape**. You should see:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/meter-v5-dark.svg">
  <img alt="Protection meter with API key, Approov and Signature all on" src="readme-images/meter-v5-light.svg">
</picture>

<details>
<summary>Why sign requests</summary>

A token proves the app is genuine, but someone who captures a token could attach it to a different request until it expires. A signature covers the request itself, and is made with a key that never leaves this app install: it is held in the Android Keystore or the iOS Secure Enclave. The package adds `Signature` and `Signature-Input` headers to each request that carries a token.

The `STEP 8` line is in `approovSetup` because initialization resets it. That is also why you reload: `approovSetup` runs again only when Approov starts again. If message signing is off for your account, you still get a shape, and the meter says the requests are not signed. More in [message signing](https://github.com/approov/approov-service-react-native/blob/main/ADVANCED.md#message-signing).
</details>

## Runtime Secrets

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/part-secret-dark.svg">
  <img alt="Your code sends a placeholder. The Approov package swaps in the real key, which the Approov cloud delivers at runtime as a secure string only to a genuine app, and the Shapes API gets the real key." src="readme-images/part-secret-light.svg">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="readme-images/step-9-dark.svg">
  <img alt="Step 9 of 9, Runtime Secrets. Changes: App.js, terminal, run the app." src="readme-images/step-9-light.svg">
</picture>

### Deliver the API key at runtime

Use this when you can't change the API, for example when a third party runs it. With Approov Runtime Secrets, the key no longer ships in your app. Approov stores it as a **secure string** and delivers it at runtime, only to your genuine app.

1. In `src/App.js`, change `v5` back to `v1` in `shapesUrl`, and replace the API key with a placeholder:

    ```js
      key: 'shapes_api_key_placeholder',
    ```

2. Store the real key in Approov as a secure string:

    ```sh
    approov secstrings -addKey shapes_api_key_placeholder -predefinedValue yXClypapWNHIifHUWmBIyPFAm
    ```

3. In `src/App.js`, uncomment the `STEP 9` line in `approovSetup`.

Save the file, then press `r` in the Metro terminal to reload the app. Tap **Get shape**. You get a shape, **but the key is no longer in the app.** The app sends the placeholder, and the package swaps in the secure string just before the request leaves, only on a device that passed Approov's checks.

<details>
<summary>More about secure strings</summary>

The `STEP 9` line tells the package that the `Api-Key` header holds the name of a [secure string](https://docs.approov.io/backend-integration/secure-strings/). You can use both approaches in one app: tokens for the APIs you run, secure strings for the ones you don't.
</details>

## If you don't get a shape

The card under the shape says what went wrong. Tap the copy button to copy the request ID for support.

<img src="readme-images/shapes-token-missing.png" width="240" alt="The Shapes app showing a token_missing rejection with a hint">

| The card shows | Check |
|---|---|
| `token_missing` | Step 5 is done with your config string, you rebuilt the app in step 6, and `approov api -list` shows `shapes.approov.io` (step 3). |
| `token_signature_invalid` | The device failed Approov's checks. Check step 4 (Android) or the `forcepass` command in step 6 (iOS simulator), and wait 30 seconds after it. |
| `signature_missing` | Check the `STEP 8` line, and that you reloaded the app after you changed it. |
| `api_key_invalid` | In step 9, check the `secstrings` command and the `STEP 9` line. |
| No response, `Network request failed` (`Network Error` with axios) | Approov stopped the request, or a proxy such as Charles or mitmproxy is intercepting traffic. React Native reports both as a network failure. Turn any proxy off, then check the debug log below. If the debug log shows an `arc` value, send it to support, or [decode it](https://docs.approov.io/app-integration/frontend/attestation/#decoding-an-attestation-response-code). |

<details>
<summary>Still stuck</summary>

* See why a device failed: turn on the package's debug log, then look for the token line and its `arc` value. Add this line at the start of `approovSetup` and reload the app. Read the log with `adb logcat -s ApproovService` on Android, or search for `ApproovService` in the Console app on iOS, with debug messages included. More in [logging](https://github.com/approov/approov-service-react-native/blob/main/LOGGING.md).

    ```js
      ApproovService.setLogLevel(ApproovService.Log.DEBUG);
    ```

* See your account's results with `approov metrics`. They show up within a minute.
* If your device fails your security policy, for example because it is rooted, force the device that fetched a token most recently to pass:

    ```sh
    approov forcepass -addDevice latest
    ```
</details>

## Next: your own app

The Shapes API did the server side for you. For your own app:

1. Add Approov with the [package README](https://github.com/approov/approov-service-react-native).
2. [Check Approov tokens on your backend](https://docs.approov.io/getting-started/integrate-backend/). Until your backend checks them, your API is not protected.
3. [Register your release signing certificate](https://docs.approov.io/getting-started/add-app-signing-certificates/).
4. [Go live](https://docs.approov.io/getting-started/go-live/): monitor first, then reject requests without a valid token.
