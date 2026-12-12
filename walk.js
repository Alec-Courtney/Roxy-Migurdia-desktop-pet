'use strict';

// One route stays on the display where the walk began. Native bounds can
// round differently at each step, so never integrate them back into a stride.
function makeRoute({ x, y, size, workArea, direction, distance, automatic }) {
  if (![x, y, size?.width, size?.height, workArea?.x, workArea?.y, workArea?.width,
    workArea?.height, distance].every(Number.isFinite) || ![-1, 1].includes(direction) ||
    distance <= 0 || size.width <= 0 || size.height <= 0) return null;
  const right = workArea.x + workArea.width - size.width;
  const bottom = workArea.y + workArea.height - size.height;
  if (right <= workArea.x || bottom < workArea.y) return null;
  const start = Math.max(workArea.x, Math.min(x, right));
  const room = sign => sign > 0 ? right - start : start - workArea.x;
  let sign = direction;
  if (automatic && room(sign) < distance && room(-sign) > room(sign)) sign *= -1;
  const length = Math.min(room(sign), distance);
  if (length < 2) return null;
  return {
    start, y: Math.max(workArea.y, Math.min(y, bottom)), size: { ...size },
    direction: sign, length
  };
}

function walkBounds(route, progress) {
  if (!route || !Number.isFinite(progress)) return null;
  const fraction = Math.min(1, Math.max(0, progress));
  return {
    x: route.start + route.direction * route.length * fraction,
    y: route.y, ...route.size
  };
}

module.exports = { makeRoute, walkBounds };
