export interface StudentProfile {
  name: string;
  universityRollNo: string;
  group: string;
  section: string;
  classRollNo: string;
  subject: string;
}

export const STUDENT_DETAILS: StudentProfile = {
  name: 'B. Hima Varsha',
  universityRollNo: '2301010197',
  group: '2',
  section: 'CSE 6',
  classRollNo: '10',
  subject: 'Wireless Communication',
};

export const SAMPLE_INPUTS = {
  radius: '2',
  clusterSize: '7',
};

export const STANDARD_CLUSTER_SIZES = [3, 4, 7, 12, 13, 19] as const;

export interface HexShiftPair {
  i: number;
  j: number;
}

export interface ValidationErrors {
  radius?: string;
  clusterSize?: string;
}

export interface FrequencyReuseResult {
  radius: number;
  clusterSize: number;
  threeN: number;
  reuseDistance: number;
  reuseRatio: number;
  shiftPair: HexShiftPair | null;
  sirDbEstimate: number;
}

/**
 * Finds non-negative integers (i, j) such that N = i^2 + i*j + j^2.
 * Returns null if N is not a valid hexagonal cluster size.
 */
export function findHexShiftPair(n: number): HexShiftPair | null {
  if (!Number.isInteger(n) || n < 1) {
    return null;
  }

  const limit = Math.ceil(Math.sqrt(n));
  for (let i = limit; i >= 0; i--) {
    for (let j = 0; j <= i; j++) {
      if (i * i + i * j + j * j === n) {
        return { i, j };
      }
    }
  }
  return null;
}

export function validateInputs(
  radiusRaw: string,
  clusterSizeRaw: string
): { valid: boolean; errors: ValidationErrors; radius?: number; clusterSize?: number } {
  const errors: ValidationErrors = {};

  const trimmedR = radiusRaw.trim();
  const trimmedN = clusterSizeRaw.trim();

  let parsedR: number | undefined;
  let parsedN: number | undefined;

  if (trimmedR === '') {
    errors.radius = 'Please enter a cell radius (R) in kilometers.';
  } else {
    const val = Number(trimmedR);
    if (!Number.isFinite(val)) {
      errors.radius = 'Cell radius must be a valid numerical value.';
    } else if (val <= 0) {
      errors.radius = 'Cell radius (R) must be greater than 0 km.';
    } else if (val > 100000) {
      errors.radius = 'Cell radius (R) must be 100,000 km or less.';
    } else {
      parsedR = val;
    }
  }

  if (trimmedN === '') {
    errors.clusterSize = 'Please enter a cluster size (N).';
  } else {
    const val = Number(trimmedN);
    if (!Number.isFinite(val)) {
      errors.clusterSize = 'Cluster size must be a valid numerical value.';
    } else if (val <= 0) {
      errors.clusterSize = 'Cluster size (N) must be greater than 0.';
    } else if (val > 10000) {
      errors.clusterSize = 'Cluster size (N) must be 10,000 or less.';
    } else {
      parsedN = val;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    radius: parsedR,
    clusterSize: parsedN,
  };
}

export function calculateFrequencyReuse(radius: number, clusterSize: number): FrequencyReuseResult {
  const threeN = 3 * clusterSize;
  const reuseRatio = Math.sqrt(threeN);
  const reuseDistance = radius * reuseRatio;
  const shiftPair = findHexShiftPair(clusterSize);

  // Theoretical worst-case first-tier S/I ratio in dB assuming path-loss exponent n = 4 and i0 = 6
  const linearSir = Math.pow(reuseRatio, 4) / 6;
  const sirDbEstimate = 10 * Math.log10(linearSir);

  return {
    radius,
    clusterSize,
    threeN,
    reuseDistance,
    reuseRatio,
    shiftPair,
    sirDbEstimate,
  };
}

export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '0';
  return value.toFixed(decimals);
}

export function formatInputEcho(value: number): string {
  if (Number.isInteger(value)) {
    return value.toString();
  }
  return parseFloat(value.toFixed(4)).toString();
}

export interface HexCellNode {
  q: number;
  r: number;
  x: number;
  y: number;
  channelIndex: number; // 1 for F1 (center & reuse), 2..N for cluster members
  label: string;
  role: 'center' | 'reuse' | 'cluster' | 'surrounding';
  distanceFromOriginUnits: number;
}

/**
 * Generates an exact hexagonal cellular tessellation around the origin (0, 0).
 * When shiftPair (i, j) exists (N = i^2 + i*j + j^2), assigns exact co-channel
 * congruence classes modulo the cluster lattice v1 = (i, j), v2 = (-j, i + j).
 */
export function generateHexagonalGrid(
  clusterSize: number,
  shiftPair: HexShiftPair | null,
  hexSize: number,
  gridRadius: number
): {
  cells: HexCellNode[];
  reuseTargets: HexCellNode[];
} {
  const cells: HexCellNode[] = [];
  const reuseTargets: HexCellNode[] = [];

  // Pointy-top hex axial to pixel conversion
  const toPixel = (q: number, r: number) => ({
    x: hexSize * Math.sqrt(3) * (q + r / 2),
    y: hexSize * 1.5 * r,
  });

  // Axial distance in multiples of center-to-center spacing (sqrt(3) * R)
  const hexUnitDist = (q: number, r: number) => Math.sqrt(q * q + q * r + r * r);

  if (shiftPair && clusterSize <= 49) {
    const { i, j } = shiftPair;
    const n = i * i + i * j + j * j;

    // Lattice basis vectors: v1 = (i, j), v2 = (-j, i + j)
    const v1q = i;
    const v1r = j;
    const v2q = -j;
    const v2r = i + j;

    // Reduce (q, r) modulo the lattice to find canonical representative in central Voronoi cell
    const reduceToCluster = (q: number, r: number): { rq: number; rr: number } => {
      if (n === 1) return { rq: 0, rr: 0 };

      const u = (i + j) * q + j * r;
      const v = -j * q + i * r;
      const alpha = Math.floor(u / n);
      const beta = Math.floor(v / n);

      let bestDq = q;
      let bestDr = r;
      let bestDist = Infinity;

      for (let da = -1; da <= 2; da++) {
        for (let db = -1; db <= 2; db++) {
          const a = alpha + da;
          const b = beta + db;
          const candQ = q - (a * v1q + b * v2q);
          const candR = r - (a * v1r + b * v2r);
          const d = candQ * candQ + candQ * candR + candR * candR;
          // Tie-breaker using deterministic angle/coordinates for Voronoi boundary cases
          const tie = d + (candQ * 0.0001 + candR * 0.00001);
          if (tie < bestDist) {
            bestDist = tie;
            bestDq = candQ;
            bestDr = candR;
          }
        }
      }

      return { rq: bestDq, rr: bestDr };
    };

    // Build stable channel numbering 1..N for the canonical cluster representatives
    const repMap = new Map<string, number>();
    const centralClusterCoords: Array<{ q: number; r: number; dist: number }> = [];

    for (let q = -gridRadius; q <= gridRadius; q++) {
      const r1 = Math.max(-gridRadius, -q - gridRadius);
      const r2 = Math.min(gridRadius, -q + gridRadius);
      for (let r = r1; r <= r2; r++) {
        const { rq, rr } = reduceToCluster(q, r);
        const key = `${rq},${rr}`;
        if (!repMap.has(key)) {
          repMap.set(key, 0);
          centralClusterCoords.push({
            q: rq,
            r: rr,
            dist: rq * rq + rq * rr + rr * rr,
          });
        }
      }
    }

    centralClusterCoords.sort((a, b) => a.dist - b.dist || a.q - b.q || a.r - b.r);
    centralClusterCoords.forEach((coord, idx) => {
      repMap.set(`${coord.q},${coord.r}`, idx + 1);
    });

    // Exact 6 first-tier co-channel coordinates from rotating (i, j) by 60 deg steps
    const firstTierKeys = new Set<string>();
    let curQ = i;
    let curR = j;
    for (let step = 0; step < 6; step++) {
      firstTierKeys.add(`${curQ},${curR}`);
      const nextQ = -curR;
      const nextR = curQ + curR;
      curQ = nextQ;
      curR = nextR;
    }

    for (let q = -gridRadius; q <= gridRadius; q++) {
      const r1 = Math.max(-gridRadius, -q - gridRadius);
      const r2 = Math.min(gridRadius, -q + gridRadius);
      for (let r = r1; r <= r2; r++) {
        const { rq, rr } = reduceToCluster(q, r);
        const channelIndex = repMap.get(`${rq},${rr}`) ?? 1;
        const isOrigin = q === 0 && r === 0;
        const isCoChannel = channelIndex === 1 && !isOrigin;
        const isInCentralCluster = q === rq && r === rr && !isOrigin;

        const role: HexCellNode['role'] = isOrigin
          ? 'center'
          : isCoChannel
          ? 'reuse'
          : isInCentralCluster
          ? 'cluster'
          : 'surrounding';

        const { x, y } = toPixel(q, r);
        const node: HexCellNode = {
          q,
          r,
          x,
          y,
          channelIndex,
          label: `F${channelIndex}`,
          role,
          distanceFromOriginUnits: hexUnitDist(q, r),
        };

        cells.push(node);

        if (firstTierKeys.has(`${q},${r}`)) {
          reuseTargets.push(node);
        }
      }
    }

    return { cells, reuseTargets };
  }

  // Fallback for non-tessellating or very large cluster sizes:
  // Render a clean symmetric hexagonal field with central cell at (0,0)
  for (let q = -gridRadius; q <= gridRadius; q++) {
    const r1 = Math.max(-gridRadius, -q - gridRadius);
    const r2 = Math.min(gridRadius, -q + gridRadius);
    for (let r = r1; r <= r2; r++) {
      const isOrigin = q === 0 && r === 0;
      const { x, y } = toPixel(q, r);
      const dist = hexUnitDist(q, r);
      const role: HexCellNode['role'] = isOrigin
        ? 'center'
        : dist <= 1.1
        ? 'cluster'
        : 'surrounding';

      cells.push({
        q,
        r,
        x,
        y,
        channelIndex: isOrigin ? 1 : 0,
        label: isOrigin ? 'F1' : '',
        role,
        distanceFromOriginUnits: dist,
      });
    }
  }

  return { cells, reuseTargets };
}
