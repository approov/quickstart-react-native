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

// The Shapes screen: header, protection meter, stage, result card and action
// bar. App.js gives it the URLs and the function that sends a request, so the
// Approov steps of the tutorial stay in App.js.

import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  ToastAndroid,
  TurboModuleRegistry,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { Graphic, Tone, pathOf } from './outcome';
import { protectionLabel, protectionOf } from './protection';
import { startRequest, useShapesRequests } from './requests';
import { Line, StageGraphic, graphicLabel } from './Stage';
import { colors, radius, size, space, type } from './theme';

const COPY = {
  idleCaption: 'Tap Get shape to call the API',
  loadingCaption: path => `Calling ${path}…`,
  meterLabel: 'Protection',
  hello: 'Say hello',
  getShape: 'Get shape',
  hintLabel: 'What to check',
  copyLabel: 'Copy request ID',
  copied: 'Request ID copied',
};

const SHAPE_GRAPHICS = [
  Graphic.CIRCLE,
  Graphic.SQUARE,
  Graphic.TRIANGLE,
  Graphic.RECTANGLE,
];

// The clipboard module that React Native still ships. Its JavaScript wrapper
// logs a deprecation warning, so the app calls the native module directly.
const clipboard = TurboModuleRegistry.get('Clipboard');

// True when the user asked the system to reduce motion
const useReduceMotion = () => {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (mounted) {
        setReduce(value);
      }
    });
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduce,
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);
  return reduce;
};

// The spinner in the tapped button: one turn every 0.8 s, or a still ring at
// 0.6 opacity when reduce motion is on
const Spinner = ({ color, reduceMotion }) => {
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotion) {
      return undefined;
    }
    const loop = Animated.loop(
      Animated.timing(turn, {
        toValue: 1,
        duration: 800,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, turn]);
  const rotate = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  return (
    <Animated.View
      style={[
        styles.spinner,
        reduceMotion
          ? { borderColor: color, opacity: 0.6 }
          : {
              borderColor: color,
              borderRightColor: 'transparent',
              transform: [{ rotate }],
            },
      ]}
    />
  );
};

const Tick = ({ color }) => (
  <View style={styles.tick}>
    <Line x1={2.5} y1={6.5} x2={5} y2={9} w={2.2} s={1} color={color} />
    <Line x1={5} y1={9} x2={9.5} y2={3.5} w={2.2} s={1} color={color} />
  </View>
);

const Meter = ({ path, installSignature, c }) => {
  const level = protectionOf(path, installSignature);
  const segments = [
    ['API key', level.apiKey],
    ['Approov', level.approov],
    ['Signature', level.signature],
  ];
  return (
    <View
      style={styles.meter}
      accessible
      accessibilityLabel={
        level.sentence
          ? `${protectionLabel(level)}. ${level.sentence}`
          : `${COPY.meterLabel}: GET ${path}`
      }
    >
      <View style={styles.meterTop}>
        <Text style={[type.captionStrong, { color: c.ink }]}>
          {COPY.meterLabel}
        </Text>
        <Text style={[type.path, styles.meterPath, { color: c.inkFaint }]}>
          GET {path}
        </Text>
      </View>
      {level.sentence ? (
        <>
          <View style={styles.track}>
            {segments.map(([label, on], index) => (
              <View
                key={label}
                style={[
                  styles.segment,
                  index === 0 && styles.segmentFirst,
                  index === 2 && styles.segmentLast,
                  on
                    ? { backgroundColor: c.actionPrimary }
                    : {
                        backgroundColor: c.surfaceSunken,
                        borderWidth: 1,
                        borderColor: c.line,
                      },
                ]}
              >
                {on ? <Tick color={c.onActionPrimary} /> : null}
                <Text
                  numberOfLines={1}
                  style={[
                    type.segment,
                    on ? styles.segmentOnText : null,
                    { color: on ? c.onActionPrimary : c.inkMuted },
                  ]}
                >
                  {label}
                </Text>
              </View>
            ))}
          </View>
          <Text style={[type.caption, styles.meterNote, { color: c.inkMuted }]}>
            {level.sentence}
          </Text>
        </>
      ) : null}
    </View>
  );
};

const CopyIcon = ({ c }) => (
  <View style={styles.copyIcon}>
    <View
      style={[styles.copyBack, { borderColor: c.ink }]}
      importantForAccessibility="no"
    />
    <View
      style={[
        styles.copyFront,
        { borderColor: c.ink, backgroundColor: c.surfaceSunken },
      ]}
    />
  </View>
);

const ResultCard = ({ outcome, c, onCopy }) => {
  const pillColor =
    outcome.tone === Tone.OK
      ? c.statusOk
      : outcome.tone === Tone.ERROR
      ? c.statusError
      : c.statusNetwork;
  return (
    <ScrollView
      style={styles.cardScroll}
      contentContainerStyle={styles.cardContent}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.cardMeta}>
        <View style={[styles.pill, { backgroundColor: pillColor }]}>
          <Text numberOfLines={1} style={[type.pill, { color: c.onStatus }]}>
            {outcome.pill}
          </Text>
        </View>
        {outcome.code ? (
          <Text style={[type.code, styles.flexText, { color: c.inkFaint }]}>
            {outcome.code}
          </Text>
        ) : null}
      </View>
      <Text style={[type.cardTitle, { color: c.ink }]}>{outcome.title}</Text>
      {outcome.body ? (
        <Text style={[type.body, styles.cardBody, { color: c.inkMuted }]}>
          {outcome.body}
        </Text>
      ) : null}
      {outcome.hint ? (
        <View style={[styles.hint, { borderTopColor: c.line }]}>
          <Text
            style={[type.captionStrong, styles.hintLabel, { color: c.ink }]}
          >
            {COPY.hintLabel}
          </Text>
          <Text style={[type.body, { color: c.inkMuted }]}>{outcome.hint}</Text>
        </View>
      ) : null}
      {outcome.requestId ? (
        <View style={styles.cardFoot}>
          <Text style={[type.code, styles.flexText, { color: c.inkFaint }]}>
            Request {outcome.requestId.slice(0, 8)}
          </Text>
          <Pressable
            onPress={() => onCopy(outcome.requestId)}
            accessibilityRole="button"
            accessibilityLabel={COPY.copyLabel}
            hitSlop={6}
            style={({ pressed }) => [
              styles.copyButton,
              { backgroundColor: c.surfaceSunken },
              pressed && styles.pressed,
            ]}
          >
            <CopyIcon c={c} />
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
};

const ActionButton = ({ label, primary, busy, onPress, c, reduceMotion }) => {
  const [focused, setFocused] = useState(false);
  const textColor = primary ? c.onActionPrimary : c.ink;
  return (
    <Pressable
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy }}
      style={styles.buttonSlot}
    >
      {({ pressed }) => (
        <>
          <View
            style={[
              styles.button,
              primary
                ? {
                    backgroundColor: c.actionPrimary,
                    borderColor: c.actionPrimary,
                  }
                : { borderColor: c.lineStrong },
              pressed && styles.pressed,
            ]}
          >
            {pressed ? <View style={styles.pressedShade} /> : null}
            {busy ? (
              <Spinner color={textColor} reduceMotion={reduceMotion} />
            ) : null}
            <Text numberOfLines={1} style={[type.button, { color: textColor }]}>
              {label}
            </Text>
          </View>
          {focused ? (
            <View style={[styles.focusRing, { borderColor: c.focus }]} />
          ) : null}
        </>
      )}
    </Pressable>
  );
};

const Screen = ({ title, subtitle, helloUrl, shapesUrl, send }) => {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = colors[scheme];
  const reduceMotion = useReduceMotion();
  const { busy, outcome, installSignature } = useShapesRequests();
  const [stageHeight, setStageHeight] = useState(0);
  const [toast, setToast] = useState(false);

  const path = pathOf(shapesUrl);
  const graphic = busy || !outcome ? Graphic.IDLE : outcome.graphic;
  const caption = busy
    ? COPY.loadingCaption(busy === 'hello' ? pathOf(helloUrl) : path)
    : outcome
    ? null
    : COPY.idleCaption;

  // The shape enters with scale 0.92 to 1 and a fade over 180 ms, and the
  // card fades in over 120 ms. With reduce motion on there is no scale.
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const cardOpacity = useRef(new Animated.Value(1)).current;
  const shown = useRef(outcome);
  useEffect(() => {
    if (!outcome || outcome === shown.current) {
      return;
    }
    shown.current = outcome;
    cardOpacity.setValue(0);
    Animated.timing(cardOpacity, {
      toValue: 1,
      duration: 120,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
    if (SHAPE_GRAPHICS.includes(outcome.graphic)) {
      scale.setValue(reduceMotion ? 1 : 0.92);
      opacity.setValue(0);
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 1,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    }
    // Android reads the card as a live region; iOS needs an announcement
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(
        [outcome.pill, outcome.title, outcome.body].filter(Boolean).join('. '),
      );
    }
  }, [outcome, reduceMotion, scale, opacity, cardOpacity]);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const timer = setTimeout(() => setToast(false), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  const copy = requestId => {
    if (clipboard) {
      clipboard.setString(requestId);
    }
    if (Platform.OS === 'android') {
      // Android 13 and later show their own clipboard confirmation
      if (Platform.Version < 33) {
        ToastAndroid.show(COPY.copied, ToastAndroid.SHORT);
      } else {
        AccessibilityInfo.announceForAccessibility(COPY.copied);
      }
    } else {
      setToast(true);
      AccessibilityInfo.announceForAccessibility(COPY.copied);
    }
  };

  // The stage graphic takes the free space, from 168 down to 88
  const captionSpace = caption ? space[3] + 18 : 0;
  const graphicSize = Math.max(
    size.stageMin,
    Math.min(size.stage, stageHeight - space[6] - space[4] - captionSpace),
  );

  return (
    <View style={[styles.root, { backgroundColor: c.canvas }]}>
      <StatusBar
        barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />
      <SafeAreaView style={styles.safe}>
        <View style={styles.column}>
          <View style={styles.header}>
            <Text
              accessibilityRole="header"
              style={[type.title, { color: c.ink }]}
            >
              {title}
            </Text>
            <Text
              style={[type.subtitle, styles.subtitle, { color: c.inkMuted }]}
            >
              {subtitle}
            </Text>
            <Meter path={path} installSignature={installSignature} c={c} />
          </View>
          <View
            style={[
              styles.stage,
              { minHeight: size.stageMin + space[6] + space[4] + captionSpace },
            ]}
            onLayout={event => setStageHeight(event.nativeEvent.layout.height)}
          >
            <Animated.View
              accessible
              accessibilityRole="image"
              accessibilityLabel={graphicLabel(graphic, outcome?.title)}
              style={
                SHAPE_GRAPHICS.includes(graphic)
                  ? { opacity, transform: [{ scale }] }
                  : null
              }
            >
              <StageGraphic graphic={graphic} size={graphicSize} c={c} />
            </Animated.View>
            {caption ? (
              <Text
                style={[type.caption, styles.caption, { color: c.inkMuted }]}
              >
                {caption}
              </Text>
            ) : null}
          </View>
          {outcome ? (
            <Animated.View
              style={[
                styles.card,
                {
                  backgroundColor: c.surface,
                  borderColor: c.line,
                  opacity: cardOpacity,
                },
              ]}
            >
              <ResultCard outcome={outcome} c={c} onCopy={copy} />
            </Animated.View>
          ) : null}
          <View style={styles.actions}>
            <ActionButton
              label={COPY.hello}
              busy={busy === 'hello'}
              onPress={() => startRequest('hello', helloUrl, send)}
              c={c}
              reduceMotion={reduceMotion}
            />
            <ActionButton
              label={COPY.getShape}
              primary
              busy={busy === 'shape'}
              onPress={() => startRequest('shape', shapesUrl, send)}
              c={c}
              reduceMotion={reduceMotion}
            />
          </View>
          {toast ? (
            <View
              pointerEvents="none"
              style={[styles.toast, { backgroundColor: c.actionPrimary }]}
            >
              <Text style={[type.body, { color: c.onActionPrimary }]}>
                {COPY.copied}
              </Text>
            </View>
          ) : null}
        </View>
      </SafeAreaView>
    </View>
  );
};

const ShapesScreen = props => (
  <SafeAreaProvider>
    <Screen {...props} />
  </SafeAreaProvider>
);

export default ShapesScreen;

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1, alignItems: 'center' },
  column: { flex: 1, width: '100%', maxWidth: size.column },
  header: { paddingHorizontal: space[5], paddingTop: space[5] },
  subtitle: { marginTop: space[1] },
  meter: { marginTop: space[4] },
  meterTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: space[2],
  },
  meterPath: { flexShrink: 1, marginLeft: space[2] },
  track: { flexDirection: 'row', gap: 4 },
  segment: {
    flex: 1,
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    gap: 5,
    borderRadius: 4,
  },
  segmentFirst: {
    borderTopLeftRadius: radius.full,
    borderBottomLeftRadius: radius.full,
  },
  segmentLast: {
    borderTopRightRadius: radius.full,
    borderBottomRightRadius: radius.full,
  },
  segmentOnText: type.captionStrong.fontFamily
    ? { fontFamily: type.captionStrong.fontFamily }
    : { fontWeight: '600' },
  tick: { width: 12, height: 12 },
  meterNote: { marginTop: space[2] },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: space[6],
    paddingBottom: space[4],
    paddingHorizontal: space[5],
  },
  caption: { marginTop: space[3], textAlign: 'center' },
  card: {
    flexShrink: 1,
    marginHorizontal: space[5],
    borderWidth: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  cardScroll: { flexGrow: 0, flexShrink: 1 },
  cardContent: { padding: space[4] },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    marginBottom: space[2],
  },
  pill: {
    minHeight: 22,
    paddingHorizontal: 7,
    borderRadius: radius.sm,
    justifyContent: 'center',
  },
  flexText: { flexShrink: 1 },
  cardBody: { marginTop: space[2] },
  hint: { marginTop: space[3], paddingTop: space[3], borderTopWidth: 1 },
  hintLabel: { marginBottom: space[1] },
  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[2],
    marginTop: space[3],
  },
  copyButton: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyIcon: { width: 16, height: 16 },
  copyBack: {
    position: 'absolute',
    left: 1,
    top: 1,
    width: 9.5,
    height: 9.5,
    borderWidth: 1.8,
    borderRadius: 2,
  },
  copyFront: {
    position: 'absolute',
    left: 5,
    top: 5,
    width: 9.5,
    height: 9.5,
    borderWidth: 1.8,
    borderRadius: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: space[3],
    paddingTop: space[5],
    paddingHorizontal: space[5],
    paddingBottom: space[5],
  },
  buttonSlot: { flex: 1 },
  button: {
    height: size.button,
    borderRadius: radius.full,
    borderWidth: size.stroke,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[2],
    paddingHorizontal: space[4],
    overflow: 'hidden',
  },
  pressed: { transform: [{ scale: 0.98 }] },
  pressedShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  focusRing: {
    position: 'absolute',
    left: -4,
    right: -4,
    top: -4,
    bottom: -4,
    borderWidth: 2,
    borderRadius: radius.full,
  },
  spinner: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: size.button + space[5] * 2 + space[3],
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderRadius: radius.full,
  },
});
