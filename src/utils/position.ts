export interface DropdownPlacement {
  openAbove: boolean;
  alignRight: boolean;
  shiftX: number;
}

export interface ComputeDropdownPlacementOptions {
  margin?: number;
  preferRight?: boolean;
}

/**
 * Uses `getBoundingClientRect()` to determine whether a dropdown should flip
 * above its trigger, align right, and horizontally shift to stay within the viewport.
 */
export function computeDropdownPlacement(
  triggerEl: HTMLElement | null,
  dropEl: HTMLElement | null,
  { margin = 8, preferRight = false }: ComputeDropdownPlacementOptions = {}
): DropdownPlacement {
  const fallback: DropdownPlacement = {
    openAbove: false,
    alignRight: Boolean(preferRight),
    shiftX: 0,
  };
  if (typeof window === "undefined" || !triggerEl || !dropEl) {
    return fallback;
  }

  const triggerRect = triggerEl.getBoundingClientRect();
  const dropRect = dropEl.getBoundingClientRect();
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight || 0;
  const viewportWidth =
    window.innerWidth || document.documentElement.clientWidth || 0;

  const spaceBelow = viewportHeight - triggerRect.bottom;
  const spaceAbove = triggerRect.top;
  const neededHeight = dropRect.height + margin;

  const openAbove = spaceBelow < neededHeight && spaceAbove > spaceBelow;

  let alignRight = Boolean(preferRight);
  const neededWidth = dropRect.width + margin;
  if (!alignRight && viewportWidth > 0) {
    const spaceRight = viewportWidth - triggerRect.left;
    const spaceLeft = triggerRect.right;
    if (spaceRight < neededWidth && spaceLeft > spaceRight) {
      alignRight = true;
    }
  } else if (alignRight && viewportWidth > 0) {
    const spaceLeft = triggerRect.right;
    const spaceRight = viewportWidth - triggerRect.left;
    if (spaceLeft < neededWidth && spaceRight > spaceLeft) {
      alignRight = false;
    }
  }

  let shiftX = 0;
  if (viewportWidth > 0 && dropRect.width > 0) {
    const expectedLeft = alignRight
      ? triggerRect.right - dropRect.width
      : triggerRect.left;
    const expectedRight = expectedLeft + dropRect.width;

    if (expectedRight > viewportWidth - margin) {
      shiftX = viewportWidth - margin - expectedRight;
    }
    if (expectedLeft + shiftX < margin) {
      shiftX = margin - expectedLeft;
    }
  }

  return { openAbove, alignRight, shiftX: Math.round(shiftX) };
}
