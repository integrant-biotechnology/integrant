// Build-time survey plate of Australia for the contact page's location panel.
// A hand-traced coastline (mainland plus Tasmania, Kangaroo Island and
// Melville Island) is rasterised into a staggered dot grid by point-in-polygon
// testing and rendered as static SVG, with zero client JS: the same approach
// as neural-field.ts. The outline is traced at roughly 0.3 degree accuracy,
// which is finer than the dot pitch, so only the silhouette ever shows.
//
// Every dot is binned by its great-circle distance from Sydney. The page
// renders one <g> per band rather than per-dot styles, which keeps the markup
// small and lets a single CSS loop send a wave outward from Sydney.

type Pt = [number, number]; // [lon, lat]

const MAINLAND: Pt[] = [
  // Cape York, then south down the east coast
  [142.5, -10.7], [142.8, -11.0], [143.2, -11.9], [143.5, -12.6], [143.5, -13.5], [143.8, -14.0],
  [144.5, -14.3], [145.3, -14.9], [145.4, -16.0], [145.8, -16.9], [146.1, -17.8], [146.3, -18.6],
  [146.8, -19.25], [147.5, -19.6], [148.3, -20.0], [148.9, -20.5], [149.2, -21.1], [149.6, -22.1],
  [150.1, -22.3], [150.8, -23.0], [150.8, -23.5], [151.3, -23.9], [152.4, -24.8], [152.9, -25.3],
  [153.3, -24.8], [153.2, -25.9], [153.1, -26.4], [153.1, -27.4], [153.5, -28.2], [153.6, -28.6],
  [153.3, -29.5], [153.1, -30.3], [152.9, -31.4], [152.5, -32.2], [151.8, -32.9], [151.3, -33.6],
  [151.25, -33.9], [151.1, -34.4], [150.8, -34.9], [150.4, -35.6], [150.1, -36.3], [150.0, -37.0],
  [149.9, -37.5],
  // Victoria and the south-east
  [149.0, -37.8], [148.1, -37.85], [147.6, -38.0], [146.9, -38.6], [146.4, -39.1], [145.9, -38.7],
  [145.5, -38.5], [144.9, -38.3], [144.6, -38.3], [143.9, -38.7], [143.5, -38.85], [142.5, -38.4],
  [141.6, -38.3], [140.9, -38.05], [140.0, -37.5], [139.7, -37.0], [139.3, -36.0], [138.9, -35.6],
  // South Australia: Fleurieu, the two gulfs, Eyre Peninsula
  [138.2, -35.65], [138.45, -35.1], [138.5, -34.8], [138.1, -34.2], [137.8, -35.0], [136.9, -35.25],
  [137.4, -34.6], [137.6, -33.9], [137.8, -32.6], [137.4, -33.1], [136.5, -33.9], [136.0, -34.4],
  [135.65, -34.95], [135.3, -34.4], [135.15, -33.7], [134.6, -33.2], [134.2, -32.75], [133.7, -32.15],
  // The Bight and the south-west
  [132.6, -32.0], [131.2, -31.5], [129.0, -31.65], [127.0, -32.3], [125.0, -32.9], [123.6, -33.9],
  [122.0, -33.9], [120.1, -33.95], [119.0, -34.5], [117.9, -35.1], [116.6, -35.0], [115.13, -34.37],
  [115.0, -33.55], [115.6, -33.3], [115.75, -32.5], [115.75, -31.95], [115.0, -30.0], [114.95, -29.0],
  [114.6, -28.8], [114.15, -27.7], [113.4, -26.4], [113.2, -25.7], [113.66, -24.88], [113.4, -24.2],
  [113.7, -23.0], [113.8, -22.0], [114.1, -21.8],
  // Pilbara and Kimberley
  [115.0, -21.55], [116.0, -20.9], [116.8, -20.6], [117.9, -20.4], [118.6, -20.3], [119.6, -20.0],
  [120.9, -19.6], [121.6, -18.6], [122.2, -18.0], [122.3, -17.2], [123.0, -16.4], [123.6, -17.2],
  [124.0, -16.5], [125.0, -15.5], [125.8, -14.5], [126.6, -13.9], [127.4, -14.0], [128.1, -14.9],
  [129.1, -14.9],
  // The Top End and the Gulf of Carpentaria
  [129.6, -14.5], [129.8, -13.6], [130.3, -12.9], [130.85, -12.45], [131.3, -12.2], [132.0, -11.6],
  [132.6, -11.5], [133.3, -11.7], [134.0, -11.9], [135.0, -12.2], [135.9, -11.95], [136.7, -12.0],
  [137.0, -12.4], [136.5, -13.0], [135.9, -13.3], [135.6, -14.0], [135.4, -14.7], [135.9, -15.3],
  [136.6, -15.9], [137.6, -16.4], [138.4, -16.8], [139.1, -17.3], [139.8, -17.6], [140.5, -17.6],
  [140.9, -17.4], [141.3, -16.4], [141.6, -15.0], [141.55, -13.6], [141.6, -12.6], [141.9, -12.0],
  [142.1, -11.2],
];

const TASMANIA: Pt[] = [
  [144.65, -40.7], [145.3, -40.8], [146.0, -41.1], [146.8, -41.05], [147.5, -40.95], [148.3, -40.9],
  [148.3, -41.5], [148.25, -42.1], [147.9, -42.9], [146.9, -43.6], [146.2, -43.5], [145.6, -42.9],
  [145.2, -42.2], [144.85, -41.5], [144.6, -40.9],
];

const KANGAROO_ISLAND: Pt[] = [[136.55, -35.75], [137.6, -35.6], [138.1, -35.75], [137.65, -36.05], [136.6, -36.0]];
const MELVILLE_ISLAND: Pt[] = [[130.0, -11.7], [130.3, -11.3], [131.2, -11.2], [131.5, -11.4], [131.3, -11.8], [130.4, -11.85]];

const LAND = [MAINLAND, TASMANIA, KANGAROO_ISLAND, MELVILLE_ISLAND];

// Even-odd ray casting.
function inside(poly: Pt[], x: number, y: number): boolean {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

const RAD = Math.PI / 180;
/** Great-circle distance in km. */
function km(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const a =
    Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 +
    Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

const SYDNEY: Pt = [151.21, -33.87];
const BAND_KM = 400;

export interface DotMap {
  width: number;
  height: number;
  /** Dots grouped by distance from Sydney, nearest band first. */
  bands: { dots: { x: number; y: number }[]; opacity: number }[];
  r: number;
  sydney: { x: number; y: number };
  /** Range rings around Sydney, in plate units (the projection is conformal enough that they stay circles). */
  rings: { km: number; r: number }[];
  /** Graticule lines every 10 degrees, in plate units. */
  meridians: number[];
  parallels: number[];
  /** Length of a 1000 km scale bar, in plate units. */
  scale1000: number;
}

/** Project lon/lat to plate space and rasterise into a staggered dot grid. */
export function buildDotMap(cols = 66): DotMap {
  // The east edge runs well past the coast so the Sydney label sits in the Tasman Sea.
  const lonMin = 111.5;
  const lonMax = 162;
  const latMin = -45;
  const latMax = -9;
  const k = Math.cos(27 * RAD); // equirectangular, true to scale at the continent's mid-latitude
  const width = 560;
  const unit = width / ((lonMax - lonMin) * k); // plate units per degree of latitude
  const height = (latMax - latMin) * unit;
  const px = (lon: number) => (lon - lonMin) * k * unit;
  const py = (lat: number) => (latMax - lat) * unit;
  const lonAt = (x: number) => lonMin + x / (k * unit);
  const latAt = (y: number) => latMax - y / unit;

  const step = width / cols;
  const rowStep = step * 0.866; // hexagonal packing
  const bins: { x: number; y: number }[][] = [];
  let row = 0;
  for (let gy = rowStep / 2; gy < height; gy += rowStep, row++) {
    for (let gx = step / 2 + (row % 2 ? step / 2 : 0); gx < width; gx += step) {
      const lon = lonAt(gx);
      const lat = latAt(gy);
      if (!LAND.some((poly) => inside(poly, lon, lat))) continue;
      const band = Math.floor(km(SYDNEY[0], SYDNEY[1], lon, lat) / BAND_KM);
      (bins[band] ??= []).push({ x: +gx.toFixed(1), y: +gy.toFixed(1) });
    }
  }

  // Nearest band reads almost solid ink; the far west settles to a quiet texture.
  const last = bins.length - 1;
  const bands = bins.map((dots, i) => ({
    dots: dots ?? [],
    opacity: +(0.95 - (0.55 * i) / Math.max(last, 1)).toFixed(2),
  }));

  const kmPerUnit = 111.2 / unit;
  return {
    width: Math.round(width),
    height: Math.round(height),
    bands,
    r: +(step * 0.2).toFixed(2),
    sydney: { x: +px(SYDNEY[0]).toFixed(1), y: +py(SYDNEY[1]).toFixed(1) },
    rings: [1000, 2000, 3000].map((d) => ({ km: d, r: +(d / kmPerUnit).toFixed(1) })),
    meridians: [120, 130, 140, 150, 160].map((lon) => +px(lon).toFixed(1)),
    parallels: [-10, -20, -30, -40].map((lat) => +py(lat).toFixed(1)),
    scale1000: +(1000 / kmPerUnit).toFixed(1),
  };
}
