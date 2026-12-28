// Centered sums keep small variations visible even when observations have a large DC offset.
export type Point = { x: number; y: number };

export function describe(points: readonly Point[]) {
  if (
    !points.length ||
    points.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))
  )
    return null;
  let min = Infinity,
    max = -Infinity,
    mean = 0,
    xMean = 0;
  for (const { x, y } of points) {
    min = Math.min(min, y);
    max = Math.max(max, y);
    mean += y - points[0].y;
    xMean += x - points[0].x;
  }
  const n = points.length;
  mean = points[0].y + mean / n;
  xMean = points[0].x + xMean / n;
  let xx = 0,
    xy = 0,
    yy = 0;
  for (const { x, y } of points) {
    xx += (x - xMean) ** 2;
    xy += (x - xMean) * (y - mean);
    yy += (y - mean) ** 2;
  }
  const slope = xy / xx;
  const fit =
    xx > 0 && Number.isFinite(slope)
      ? {
          slope,
          intercept: mean - slope * xMean,
          r2: yy > 0 ? Math.min(1, xy ** 2 / xx / yy) : null,
          predict: (x: number) => mean + (x - xMean) * slope,
        }
      : null;
  return {
    n,
    mean,
    min,
    max,
    range: max - min,
    sd: n === 1 ? null : Math.sqrt(yy / (n - 1)),
    fit,
  };
}

// Preserve acquisition order and vertical extrema. Used for display only, never for statistics.
export function envelope(points: Point[], buckets: number) {
  if (points.length <= 2 * buckets || buckets < 1) return points;
  const result = [points[0]];
  const stride = (points.length - 2) / buckets;
  for (let i = 0; i < buckets; i++) {
    const start = 1 + Math.floor(i * stride),
      end = 1 + Math.floor((i + 1) * stride);
    let lo = start,
      hi = start;
    for (let j = start + 1; j < end; j++) {
      if (points[j].y < points[lo].y) lo = j;
      if (points[j].y >= points[hi].y) hi = j;
    }
    result.push(points[Math.min(lo, hi)]);
    if (lo !== hi) result.push(points[Math.max(lo, hi)]);
  }
  result.push(points[points.length - 1]);
  return result;
}

// Least squares on [1, z, z²], with z normalized to [-1,1]. Project the
// quadratic term off the constant and linear columns before fitting it.
// Predict in the local basis so a large time origin does not cancel the signal.
export function quadratic(points: readonly Point[]) {
  if (points.length < 3) return null;
  let min = Infinity,
    max = -Infinity;
  for (const { x, y } of points) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    min = Math.min(min, x);
    max = Math.max(max, x);
  }
  const scale = (max - min) / 2,
    center = min + scale;
  if (!(scale > 0)) return null;
  const z = (x: number) => (x - center) / scale;
  let mz = 0,
    mq = 0,
    my = 0;
  for (const p of points) {
    const v = z(p.x);
    mz += v;
    mq += v * v;
    my += p.y - points[0].y;
  }
  const n = points.length;
  mz /= n;
  mq /= n;
  my = my / n + points[0].y;
  let xx = 0,
    xq = 0,
    xy = 0,
    yy = 0;
  for (const p of points) {
    const v = z(p.x),
      u = v - mz;
    xx += u * u;
    xq += u * (v * v - mq);
    xy += u * (p.y - my);
    yy += (p.y - my) ** 2;
  }
  const tilt = xq / xx;
  let qq = 0,
    qy = 0;
  for (const p of points) {
    const v = z(p.x),
      q = v * v - mq - tilt * (v - mz);
    qq += q * q;
    qy += q * (p.y - my);
  }
  if (!(qq > Number.EPSILON * n)) return null;
  const a = qy / qq,
    b = xy / xx - tilt * a,
    c = my - mz * b - mq * a;
  const predict = (x: number) => c + (b + a * z(x)) * z(x);
  const curvature = a / scale ** 2,
    slope = b / scale - 2 * curvature * center,
    intercept = predict(0);
  if (![curvature, slope, intercept].every(Number.isFinite)) return null;
  let rss = 0;
  for (const p of points) rss += (p.y - predict(p.x)) ** 2;
  return {
    curvature,
    slope,
    intercept,
    predict,
    r2: yy > 0 ? 1 - rss / yy : null,
  };
}
