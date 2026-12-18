import assert from "node:assert/strict";
import { test } from "node:test";
import { alphaBounds, dataUrlBytes, fitSize, shrinkSteps } from "../src/core/image.ts";

test("fitSize shrinks the long side and never enlarges", () => {
  assert.deepEqual(fitSize(2000, 1000, 640), { width: 640, height: 320 });
  assert.deepEqual(fitSize(300, 600, 640), { width: 300, height: 600 });
});

test("alphaBounds finds the opaque box and keeps the whole picture when it is all opaque or all clear", () => {
  const w = 6, h = 5;
  const data = new Uint8ClampedArray(w * h * 4);
  const px = (x: number, y: number, a: number) => (data[(y * w + x) * 4 + 3] = a);
  px(2, 1, 255);
  px(4, 3, 200);
  px(0, 0, 4); // under the threshold: ignored
  assert.deepEqual(alphaBounds(data, w, h), { x: 2, y: 1, width: 3, height: 3 });
  assert.deepEqual(alphaBounds(new Uint8ClampedArray(w * h * 4), w, h), { x: 0, y: 0, width: w, height: h });
  assert.deepEqual(alphaBounds(new Uint8ClampedArray(w * h * 4).fill(255), w, h), { x: 0, y: 0, width: w, height: h });
});

test("dataUrlBytes counts decoded bytes", () => {
  assert.equal(dataUrlBytes("data:image/png;base64,QUJD"), 3);
  assert.equal(dataUrlBytes("data:image/png;base64,QUI="), 2);
  assert.equal(dataUrlBytes("data:image/png;base64,QQ=="), 1);
});

test("shrinkSteps go down to a usable size", () => {
  const steps = shrinkSteps(640);
  assert.equal(steps[0], 640);
  assert.ok(steps.every((s, i) => i === 0 || s < steps[i - 1]));
  assert.ok(steps.at(-1)! >= 160);
});
