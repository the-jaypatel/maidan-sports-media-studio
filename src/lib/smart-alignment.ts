export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface AlignmentGuideLine {
  axis: "x" | "y";
  position: number;
  kind: "canvas" | "object" | "custom";
}

export interface CustomGuide {
  id: string;
  axis: "x" | "y";
  position: number;
}

export interface SnapResult {
  deltaX: number;
  deltaY: number;
  guides: AlignmentGuideLine[];
}

export function computeSmartSnap(params: {
  movingBox: Box;
  otherBoxes: Box[];
  canvasWidth: number;
  canvasHeight: number;
  customGuides: CustomGuide[];
  snapToGuides: boolean;
  snapToGrid: boolean;
  gridSize: number;
  tolerance: number;
}): SnapResult {
  const {
    movingBox,
    otherBoxes,
    canvasWidth,
    canvasHeight,
    customGuides,
    snapToGuides,
    snapToGrid,
    gridSize,
    tolerance,
  } = params;

  const mLeft = movingBox.left;
  const mCenterX = movingBox.left + movingBox.width / 2;
  const mRight = movingBox.left + movingBox.width;

  const mTop = movingBox.top;
  const mCenterY = movingBox.top + movingBox.height / 2;
  const mBottom = movingBox.top + movingBox.height;

  let bestDx = 0;
  let bestDistX = tolerance + 1;
  let matchedX: AlignmentGuideLine | null = null;

  let bestDy = 0;
  let bestDistY = tolerance + 1;
  let matchedY: AlignmentGuideLine | null = null;

  if (snapToGuides) {
    const xTargets: { pos: number; kind: AlignmentGuideLine["kind"] }[] = [
      { pos: 0, kind: "canvas" },
      { pos: canvasWidth / 2, kind: "canvas" },
      { pos: canvasWidth, kind: "canvas" },
    ];
    const yTargets: { pos: number; kind: AlignmentGuideLine["kind"] }[] = [
      { pos: 0, kind: "canvas" },
      { pos: canvasHeight / 2, kind: "canvas" },
      { pos: canvasHeight, kind: "canvas" },
    ];

    for (const g of customGuides) {
      if (g.axis === "x") xTargets.push({ pos: g.position, kind: "custom" });
      else yTargets.push({ pos: g.position, kind: "custom" });
    }

    for (const b of otherBoxes) {
      xTargets.push(
        { pos: b.left, kind: "object" },
        { pos: b.left + b.width / 2, kind: "object" },
        { pos: b.left + b.width, kind: "object" }
      );
      yTargets.push(
        { pos: b.top, kind: "object" },
        { pos: b.top + b.height / 2, kind: "object" },
        { pos: b.top + b.height, kind: "object" }
      );
    }

    const movingXPoints = [mLeft, mCenterX, mRight];
    for (const target of xTargets) {
      for (const pt of movingXPoints) {
        const dist = Math.abs(target.pos - pt);
        if (dist <= tolerance && dist < bestDistX) {
          bestDistX = dist;
          bestDx = target.pos - pt;
          matchedX = { axis: "x", position: target.pos, kind: target.kind };
        }
      }
    }

    const movingYPoints = [mTop, mCenterY, mBottom];
    for (const target of yTargets) {
      for (const pt of movingYPoints) {
        const dist = Math.abs(target.pos - pt);
        if (dist <= tolerance && dist < bestDistY) {
          bestDistY = dist;
          bestDy = target.pos - pt;
          matchedY = { axis: "y", position: target.pos, kind: target.kind };
        }
      }
    }
  }

  // Fallback to Grid snapping when no guide matched on that axis
  if (snapToGrid && gridSize > 0) {
    if (!matchedX) {
      const snappedLeft = Math.round(mLeft / gridSize) * gridSize;
      if (Math.abs(snappedLeft - mLeft) <= tolerance) {
        bestDx = snappedLeft - mLeft;
      }
    }
    if (!matchedY) {
      const snappedTop = Math.round(mTop / gridSize) * gridSize;
      if (Math.abs(snappedTop - mTop) <= tolerance) {
        bestDy = snappedTop - mTop;
      }
    }
  }

  const guides: AlignmentGuideLine[] = [];
  if (matchedX) guides.push(matchedX);
  if (matchedY) guides.push(matchedY);

  return {
    deltaX: bestDx,
    deltaY: bestDy,
    guides,
  };
}
