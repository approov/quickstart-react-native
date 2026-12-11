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

// The Shapes design tokens: colours for the light and dark themes, type
// styles, spacing and sizes. Values in points (iOS) and dp (Android).

import { Platform } from 'react-native';

export const colors = {
  light: {
    canvas: '#faf9f6',
    surface: '#ffffff',
    surfaceSunken: '#ecebe5',
    line: '#e4e1d8',
    lineStrong: '#8c887e',
    ink: '#16161a',
    inkMuted: '#55555f',
    inkFaint: '#6b6b74',
    shapeCircle: '#ffc01f',
    shapeSquare: '#ef4136',
    shapeTriangle: '#2f6bff',
    shapeRectangle: '#12a873',
    stageOutline: '#b9b5aa',
    markOk: '#0b7a53',
    markError: '#c42b23',
    markNetwork: '#9a5a06',
    statusOk: '#0b7a53',
    statusError: '#c42b23',
    statusNetwork: '#9a5a06',
    onStatus: '#ffffff',
    actionPrimary: '#16161a',
    onActionPrimary: '#faf9f6',
    focus: '#2f6bff',
  },
  dark: {
    canvas: '#111114',
    surface: '#1c1c21',
    surfaceSunken: '#26262c',
    line: '#2e2e35',
    lineStrong: '#6e6e78',
    ink: '#f1efe9',
    inkMuted: '#a3a3ad',
    inkFaint: '#8a8a94',
    shapeCircle: '#ffc01f',
    shapeSquare: '#ef4136',
    shapeTriangle: '#4d82ff',
    shapeRectangle: '#1dba82',
    stageOutline: '#4a4a52',
    markOk: '#3ccb8f',
    markError: '#ff6b61',
    markNetwork: '#e59a3a',
    statusOk: '#0b7a53',
    statusError: '#c42b23',
    statusNetwork: '#9a5a06',
    onStatus: '#ffffff',
    actionPrimary: '#f1efe9',
    onActionPrimary: '#111114',
    focus: '#6e9bff',
  },
};

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24 };
export const radius = { sm: 6, md: 12, lg: 16, full: 999 };
export const size = {
  button: 52,
  tap: 48,
  stage: 168,
  stageMin: 88,
  stroke: 1.5,
  column: 480,
};

// The system font. Android has no semibold in older system fonts, so 600 uses
// sans-serif-medium there.
const semibold =
  Platform.OS === 'android'
    ? { fontFamily: 'sans-serif-medium', fontWeight: 'normal' }
    : { fontWeight: '600' };
const mono = Platform.OS === 'ios' ? 'Menlo' : 'monospace';

export const type = {
  title: { fontSize: 28, lineHeight: 34, letterSpacing: -0.4, ...semibold },
  subtitle: { fontSize: 15, lineHeight: 20 },
  cardTitle: { fontSize: 17, lineHeight: 22, ...semibold },
  body: { fontSize: 15, lineHeight: 21 },
  caption: { fontSize: 13, lineHeight: 18 },
  captionStrong: { fontSize: 13, lineHeight: 18, ...semibold },
  button: { fontSize: 17, lineHeight: 22, ...semibold },
  code: { fontSize: 13, lineHeight: 18, fontFamily: mono },
  path: { fontSize: 12, lineHeight: 16, fontFamily: mono },
  pill: { fontSize: 13, lineHeight: 16, fontFamily: mono, fontWeight: '600' },
  segment: { fontSize: 13, lineHeight: 16 },
};

export { semibold };
