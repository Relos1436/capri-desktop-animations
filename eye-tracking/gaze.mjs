/**
 * Convert a pointer position to normalized, head-local pupil displacement.
 * Pointer and origin must use the same coordinates (e.g. viewport CSS pixels).
 * Positive head angle is clockwise in screen coordinates. This function has
 * no OS hooks, event listeners, storage, networking, or art dependencies.
 */
export function gazeOffset({
  pointer = null, origin, angle = 0, responseRadius = 115,
  enabled = true, reducedMotion = false
} = {}) {
  const neutral = { x: 0, y: 0 };
  if (!enabled || reducedMotion || !pointer || !origin) return neutral;
  if (![pointer.x, pointer.y, origin.x, origin.y, angle, responseRadius]
    .every(Number.isFinite) || responseRadius <= 0) return neutral;
  const dx = pointer.x - origin.x, dy = pointer.y - origin.y;
  const distance = Math.hypot(dx, dy);
  if (!Number.isFinite(distance)) return neutral;
  const length = Math.max(responseRadius, distance);
  const x = dx / length, y = dy / length;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  return { x: cos * x + sin * y, y: cos * y - sin * x };
}
