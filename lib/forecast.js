/**
 * Simple moving average & linear regression price trend helpers (plain JS).
 */

export function movingAverage(values, windowSize = 7) {
  if (!Array.isArray(values) || values.length === 0) return [];
  return values.map((_, index) => {
    const start = Math.max(0, index - windowSize + 1);
    const slice = values.slice(start, index + 1);
    const sum = slice.reduce((acc, v) => acc + Number(v || 0), 0);
    return Math.round(sum / slice.length);
  });
}

export function linearRegressionForecast(values, horizonDays = 14) {
  if (!Array.isArray(values) || values.length < 2) return [];
  const n = values.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  for (let i = 0; i < n; i += 1) {
    const y = Number(values[i] || 0);
    sumX += i;
    sumY += y;
    sumXY += i * y;
    sumXX += i * i;
  }

  const denominator = n * sumXX - sumX * sumX;
  const slope = denominator === 0 ? 0 : (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slope * sumX) / n;

  return Array.from({ length: horizonDays }, (_, step) => {
    const x = n + step;
    return Math.max(0, Math.round(intercept + slope * x));
  });
}
