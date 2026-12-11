# Reference
This provides a reference for the main methods defined on `ApproovService` in service layer 3.7.0. The service layer's own [REFERENCE](https://github.com/approov/approov-service-react-native/blob/3.7.0/REFERENCE.md) lists every method. These are available if you import:

```Javascript
import { ApproovProvider, ApproovService } from '@approov/approov-service-react-native';
```

Many of the methods execute asynchronously and return a `Promise`. This is resolved to indicate success, or rejected with an `error` otherwise. The `error` is a map that provides:

* `message`: A descriptive error message.
* `userInfo.type`: Type of the error which may be `general`, `network` or `rejection`. If the type is `network` then this indicates that the error was caused by a temporary networking issue, so an option should be provided to the user to retry.
* `userInfo.rejectionARC`: Only provided for a `rejection` error type. Provides the [Attestation Response Code](https://approov.io/docs/latest/approov-usage-documentation/#attestation-response-code), which could be provided to the user for communication with your app support to determine the reason for failure, without this being revealed to the end user.
* `userInfo.rejectionReasons`: Only provided for a `rejection` error type. If the [Rejection Reasons](https://approov.io/docs/latest/approov-usage-documentation/#rejection-reasons) feature is enabled, this provides a comma separated list of reasons why the app attestation was rejected.

## Initialize
You will not generally need to call this function directly, since this is called automatically if you use the `ApproovProvider` component. It is only included here for completeness.

Initializes the Approov SDK and thus enables the Approov features. The `config` will have been provided in the initial onboarding or email or can be [obtained](https://approov.io/docs/latest/approov-usage-documentation/#getting-the-initial-sdk-configuration) using the Approov CLI. This will generate an error if a second attempt is made at initialization with a different `config`.

```Javascript
ApproovService.initialize(config);
```

This function returns a `Promise` that is resolved when the operation is completed. You should always make this call soon after your app is started. Other network requests may be delayed for a short period until this call is made.

## SetDevKey
[Sets a development key](https://approov.io/docs/latest/approov-usage-documentation/#using-a-development-key) in order to force an app to be passed. This can be used if the app has to be resigned in a test environment and would thus fail attestation otherwise.

```Javascript
ApproovService.SetDevKey(devKey);
```

This function returns a `Promise` that is resolved when the operation is completed.

## SetSuppressLoggingUnknownURL
Indicates that logging should be suppressed for requests to domains that have not been added in Approov. These requests would normally cause a `UNKNOWN_URL` (Android) or `unknown URL` (iOS) to be generated. Use this option if you wish to reduce the amount of logging being generated.

```Javascript
ApproovService.setSuppressLoggingUnknownURL();
```

Note that this also suppresses logging generated for domains that match a criteria set with `addExclusionURLRegex`.

Make this call inside the `approovSetup` function that `ApproovProvider` calls through `onInitialized`. Each successful initialization resets this setting, so set it after initialization.

## SetTokenHeader
Sets the header that the Approov token is added on, as well as an optional prefix String (such as "`Bearer `"). Pass in an empty string if you do not wish to have a prefix. By default the token is provided on `Approov-Token` with no prefix.

```Javascript
ApproovService.setTokenHeader(header, prefix);
```

Make this call inside the `approovSetup` function that `ApproovProvider` calls through `onInitialized`. Each successful initialization resets this setting, so set it after initialization.

## SetBindingHeader
Sets a binding `header` that may be present on requests being made. This is for the [token binding](https://approov.io/docs/latest/approov-usage-documentation/#token-binding) feature. A header should be chosen whose value is unchanging for most requests (such as an Authorization header). If the `header` is present, then a hash of the `header` value is included in the issued Approov tokens to bind them to the value. This may then be verified by the backend API integration.

```Javascript
ApproovService.setBindingHeader(header);
```

Make this call inside the `approovSetup` function that `ApproovProvider` calls through `onInitialized`. Each successful initialization resets this setting, so set it after initialization.

## AddSubstitutionHeader
Adds the name of a `header` which should be subject to [secure strings](https://approov.io/docs/latest/approov-usage-documentation/#secure-strings) substitution. This means that if the `header` is present then the value will be used as a key to look up a secure string value which will be substituted into the `header` value instead. This allows easy migration to the use of secure strings. A `requiredPrefix` may be specified to deal with cases such as the use of "`Bearer `" prefixed before values in an authorization header. If this is not required then simply use an empty string.

```Javascript
ApproovService.addSubstitutionHeader(header, requiredPrefix);
```

Make this call inside the `approovSetup` function that `ApproovProvider` calls through `onInitialized`. Each successful initialization resets this setting, so set it after initialization.

## RemoveSubstitutionHeader
Removes a `header` previously added using `AddSubstitutionHeader`.

```Javascript
ApproovService.removeSubstitutionHeader(header);
```

## AddSubstitutionQueryParam
Adds a `key` name for a query parameter that should be subject to [secure strings](https://approov.io/docs/latest/approov-usage-documentation/#secure-strings) substitution. This means that if the query parameter is present in a URL then the value will be used as a key to look up a secure string value which will be substituted as the query parameter value instead. This allows easy migration to the use of secure strings.

```Javascript
ApproovService.addSubstitutionQueryParam(key);
```

Make this call inside the `approovSetup` function that `ApproovProvider` calls through `onInitialized`. Each successful initialization resets this setting, so set it after initialization.

## RemoveSubstitutionQueryParam
Removes a query parameter `key` name previously added using `AddSubstitutionQueryParam`.

```Javascript
ApproovService.removeSubstitutionQueryParam(key);
```

## AddExclusionURLRegex
Adds an exclusion URL [regular expression](https://regex101.com/) via the `urlRegex` parameter. If a URL for a request matches this regular expression then it will not be subject to any Approov protection.

```Javascript
ApproovService.addExclusionURLRegex(urlRegex);
```

Note that this facility must be used with *EXTREME CAUTION* due to the impact of dynamic pinning. Pinning may be applied to all domains added using Approov, and updates to the pins are received when an Approov fetch is performed. If you exclude some URLs on domains that are protected with Approov, then these will be protected with Approov pins but without a path to update the pins until a URL is used that is not excluded. Thus you are responsible for ensuring that there is always a possibility of calling a non-excluded URL, or you should make an explicit call to fetchToken if there are persistent pinning failures. Conversely, use of those option may allow a connection to be established before any dynamic pins have been received via Approov, thus potentially opening the channel to a MitM.

Make this call inside the `approovSetup` function that `ApproovProvider` calls through `onInitialized`. Each successful initialization resets this setting, so set it after initialization.

## RemoveExclusionURLRegex
Removes an exclusion URL regular expression (`urlRegex`) previously added using `AddExclusionURLRegex`.

```Javascript
ApproovService.removeExclusionURLRegex(urlRegex);
```

## Precheck
`precheck()` is deprecated in service layer 3.7.0. It does nothing and resolves at once. Remove it from your app. To find out why a request was rejected, use `getLastARC()` below.

## GetLastARC
Gets the [Attestation Response Code](https://approov.io/docs/latest/approov-usage-documentation/#attestation-response-code) of the last token, secure string or custom JWT fetch. It does not fetch. It gives an empty string if there was no fetch since initialization, or if the last fetch had no ARC.

```Javascript
ApproovService.getLastARC();
```

This function returns a `Promise` providing the result.

## SetServiceMutatorType
Chooses which Approov failures let a request proceed, and turns message signing on. The Shapes example uses it for the `/v5/shapes` step. Make this call inside `approovSetup`, as initialization resets it.

```Javascript
ApproovService.setServiceMutatorType(ApproovService.MutatorPreset.PROCEED_IF_UNAVAILABLE);
```

See [message signing](https://github.com/approov/approov-service-react-native/blob/3.7.0/ADVANCED.md#message-signing) for the options.

## GetDeviceID
Gets the [device ID](https://approov.io/docs/latest/approov-usage-documentation/#extracting-the-device-id) used by Approov to identify the particular device that the SDK is running on. Note that different Approov apps on the same device will return a different ID. Moreover, the ID may be changed by an uninstall and reinstall of the app.

```Javascript
ApproovService.getDeviceID();
```

This function returns a `Promise` providing the result.

## SetDataHashInToken
Directly sets the [token binding](https://approov.io/docs/latest/approov-usage-documentation/#token-binding) hash from the given `data` to be included in subsequently fetched Approov tokens. If the hash is different from any previously set value then this will cause the next token fetch operation to fetch a new token with the correct payload data hash. The hash appears in the `pay` claim of the Approov token as a base64 encoded string of the SHA256 hash of the data. Note that the data is hashed locally and never sent to the Approov cloud service. This is an alternative to using `SetBindingHeader` and you should not use both methods at the same time.

```Javascript
ApproovService.setDataHashInToken(data);
```

This function returns a `Promise` that is resolved when the operation is completed.

## FetchToken
Performs an Approov token fetch for the given `url`. This should be used in situations where it is not possible to use the networking interception to add the token. This will likely require network access so may take some time to complete.

```Javascript
ApproovService.fetchToken(url);
```

This function returns a `Promise` providing the result.

## GetMessageSignature
Deprecated in service layer 3.7.0: use `getAccountMessageSignature(message)`, which returns the same signature.

Gets the [message signature](https://approov.io/docs/latest/approov-usage-documentation/#message-signing) for the given `message`. This uses an account specific message signing key that is transmitted to the SDK after a successful fetch if the facility is enabled for the account. Note that if the attestation failed then the signing key provided is actually random so that the signature will be incorrect. An Approov token should always be included in the message being signed and sent alongside this signature to prevent replay attacks.

```Javascript
ApproovService.getMessageSignature(message);
```

This function returns a `Promise` providing the result.

## FetchSecureString
Fetches a [secure string](https://approov.io/docs/latest/approov-usage-documentation/#secure-strings) with the given `key`. If `newDef` is not `null` then a secure string for the particular app instance may be defined. In this case the new value is returned as the secure string. Use of an empty string for `newDef` removes the string entry. Note that the returned string should NEVER be cached by your app, you should call this function when it is needed.

```Javascript
ApproovService.fetchSecureString(key, newDef);
```

This function returns a `Promise` providing the result, which may be `null` if the `key` is not defined.

## FetchCustomJWT
Fetches a [custom JWT](https://approov.io/docs/latest/approov-usage-documentation/#custom-jwts) with the given marshaled JSON `payload`.

```Javascript
ApproovService.fetchCustomJWT(payload);
```

This function returns a `Promise` providing the result.
