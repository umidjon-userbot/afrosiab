import type { WallId } from './types'

/**
 * "Today ↔ restored" pairs.
 *  today    — photograph of the wall as it is now (Thorsten Greve, Wikimedia Commons)
 *  restored — digital restoration by the Northeast Asian History Foundation (Korea),
 *             made with the Afrasiab Museum from 2013 on. It recovers the colours of the
 *             surviving fragments; it does not repaint the lost upper parts.
 *  m        — affine map from restored-image unit coords (u,v) to today-photo unit coords,
 *             [a, b, c, d, e, f]: u' = a·u + b·v + c, v' = d·u + e·v + f.
 *             Fitted with SIFT keypoints + RANSAC (≈1 px mean residual at 2000 px width).
 */
export interface ComparePair { today: string; restored: string; m: [number, number, number, number, number, number] }

export const COMPARE: Partial<Record<WallId, ComparePair>> = {
  west: {
    today: 'afrasiab-west-wall-of-the-hall-of-the-ambassadors-mid-7th-ce',
    restored: 'afrasiab-west-wall',
    m: [0.98192, 0.00636, -0.00161, -0.00469, 0.9901, 0.00884],
  },
  south: {
    today: 'afrasiab-south-wall-of-the-hall-of-the-ambassadors-7th-centu',
    restored: 'afrasiab-south-wall',
    m: [0.97822, 0.0066, -0.00505, -0.01548, 0.94712, 0.0434],
  },
  north: {
    today: 'afrasiab-north-wall-of-the-hall-of-the-ambassadors-7th-centu',
    restored: 'afrasiab-north-wall',
    m: [0.96838, -0.00521, 0.00512, 0.10698, 1.01309, 0.08764],
  },
}

export const COMPARE_WALLS = Object.keys(COMPARE) as WallId[]
