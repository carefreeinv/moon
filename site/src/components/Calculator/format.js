/** A number as fixed-point text: fmt(3.14159, 1) → "3.1". */
export function fmt(value, digits = 2) {
  return Number(value).toFixed(digits);
}
