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

// The stage graphics from the Shapes SVGs, drawn as views on the same 160 x 160
// grid: the four shapes, and the idle, hello, rejected and offline states.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Graphic } from './outcome';

const GRID = 160;

// The accessible label of each graphic
export const graphicLabel = (graphic, title) => {
  switch (graphic) {
    case Graphic.CIRCLE:
    case Graphic.SQUARE:
    case Graphic.TRIANGLE:
    case Graphic.RECTANGLE:
      return title;
    case Graphic.HELLO:
      return 'Connected';
    case Graphic.REJECTED:
      return 'Request rejected';
    case Graphic.OFFLINE:
      return 'No response';
    default:
      return 'No shape yet';
  }
};

// A rounded line from (x1, y1) to (x2, y2), width w, on the 160 grid
export const Line = ({ x1, y1, x2, y2, w, color, s }) => {
  const length = Math.hypot(x2 - x1, y2 - y1) + w;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  return (
    <View
      style={{
        position: 'absolute',
        left: ((x1 + x2) / 2 - length / 2) * s,
        top: ((y1 + y2) / 2 - w / 2) * s,
        width: length * s,
        height: w * s,
        borderRadius: (w / 2) * s,
        backgroundColor: color,
        transform: [{ rotate: `${angle}rad` }],
      }}
    />
  );
};

// A rounded rectangle on the 160 grid, filled or with a dashed outline
const Box = ({ x, y, w, h, r, s, fill, dashed }) => (
  <View
    style={{
      position: 'absolute',
      left: x * s,
      top: y * s,
      width: w * s,
      height: h * s,
      borderRadius: r * s,
      backgroundColor: fill,
      ...(dashed
        ? { borderWidth: 4 * s, borderStyle: 'dashed', borderColor: dashed }
        : null),
    }}
  />
);

const Outline = ({ s, c }) => (
  <Box x={12} y={12} w={136} h={136} r={24} s={s} dashed={c.stageOutline} />
);

export const StageGraphic = ({ graphic, size, c }) => {
  const s = size / GRID;
  let content;
  switch (graphic) {
    case Graphic.CIRCLE:
      content = (
        <Box x={8} y={8} w={144} h={144} r={72} s={s} fill={c.shapeCircle} />
      );
      break;
    case Graphic.SQUARE:
      content = (
        <Box x={12} y={12} w={136} h={136} r={24} s={s} fill={c.shapeSquare} />
      );
      break;
    case Graphic.RECTANGLE:
      content = (
        <Box x={4} y={38} w={152} h={84} r={18} s={s} fill={c.shapeRectangle} />
      );
      break;
    case Graphic.TRIANGLE:
      // the border technique: a zero-size view with a coloured bottom border
      content = (
        <View
          style={{
            position: 'absolute',
            left: 4 * s,
            top: 10 * s,
            width: 0,
            height: 0,
            borderStyle: 'solid',
            borderLeftWidth: 76 * s,
            borderRightWidth: 76 * s,
            borderBottomWidth: 134 * s,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderBottomColor: c.shapeTriangle,
          }}
        />
      );
      break;
    case Graphic.HELLO:
      content = (
        <>
          <View
            style={{
              position: 'absolute',
              left: 10 * s,
              top: 10 * s,
              width: 140 * s,
              height: 140 * s,
              borderRadius: 70 * s,
              borderWidth: 8 * s,
              borderColor: c.markOk,
            }}
          />
          <Line
            x1={52}
            y1={82}
            x2={72}
            y2={102}
            w={10}
            s={s}
            color={c.markOk}
          />
          <Line
            x1={72}
            y1={102}
            x2={110}
            y2={62}
            w={10}
            s={s}
            color={c.markOk}
          />
        </>
      );
      break;
    case Graphic.REJECTED:
      content = (
        <>
          <Outline s={s} c={c} />
          <Line
            x1={58}
            y1={58}
            x2={102}
            y2={102}
            w={10}
            s={s}
            color={c.markError}
          />
          <Line
            x1={102}
            y1={58}
            x2={58}
            y2={102}
            w={10}
            s={s}
            color={c.markError}
          />
        </>
      );
      break;
    case Graphic.OFFLINE:
      content = (
        <>
          <Outline s={s} c={c} />
          <Line
            x1={80}
            y1={50}
            x2={80}
            y2={92}
            w={10}
            s={s}
            color={c.markNetwork}
          />
          <Box x={74} y={106} w={12} h={12} r={6} s={s} fill={c.markNetwork} />
        </>
      );
      break;
    default:
      content = <Outline s={s} c={c} />;
  }
  return (
    <View style={[styles.grid, { width: size, height: size }]}>{content}</View>
  );
};

const styles = StyleSheet.create({
  grid: { position: 'relative' },
});
