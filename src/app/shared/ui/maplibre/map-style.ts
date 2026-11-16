import type { Map as MapLibreMap } from 'maplibre-gl';

/**
 * OpenFreeMap's "Positron" style (OpenStreetMap data, no key), recoloured into the
 * Haveli palette at runtime. Map-only colours, not design tokens, taken from the
 * prototype's drawn maps.
 * - cream: warm ground, sand blocks, sage parks, white streets (find-us)
 * - night: near-black ground, charcoal blocks, ink river, quiet labels (delivery)
 */
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

export type MapTheme = 'cream' | 'night';

interface Palette {
  ground: string;
  residential: string;
  block: string;
  edge: string;
  path: string;
  street: string;
  boulevard: string;
  boulevardSoft: string;
  casing: string;
  park: string;
  wood: string;
  water: string;
  rail: string;
  label: string;
  place: string;
  waterLabel: string;
  halo: string;
}

const PALETTES: Record<MapTheme, Palette> = {
  cream: {
    ground: '#ede3d2',
    residential: '#e8dcc7',
    block: '#e3d6c0',
    edge: '#d5c6ad',
    path: '#e6dac4',
    street: '#fbf9f5',
    boulevard: '#f1dfb7',
    boulevardSoft: '#e6d6b8',
    casing: '#d5c6ad',
    park: '#d3d8b6',
    wood: '#c9d2ae',
    water: '#b9cdd0',
    rail: '#d5c6ad',
    label: '#6e6252',
    place: '#4a4038',
    waterLabel: '#5d7a80',
    halo: '#f5efe6',
  },
  night: {
    ground: '#0d1013',
    residential: '#101317',
    block: '#14181c',
    edge: '#191e23',
    path: '#171b20',
    street: '#20252b',
    boulevard: '#2b3138',
    boulevardSoft: '#22272d',
    casing: '#0d1013',
    park: '#111915',
    wood: '#111915',
    water: '#18232e',
    rail: '#1c2126',
    label: 'rgba(245, 239, 230, 0.34)',
    place: 'rgba(245, 239, 230, 0.5)',
    waterLabel: 'rgba(160, 190, 205, 0.45)',
    halo: '#0d1013',
  },
};

/** [layer id, paint property, palette key]. Layers missing from the style are skipped. */
type ColorPaintProperty =
  | 'background-color'
  | 'fill-color'
  | 'fill-outline-color'
  | 'line-color'
  | 'text-color'
  | 'text-halo-color';

const PAINT: readonly [string, ColorPaintProperty, keyof Palette][] = [
  ['background', 'background-color', 'ground'],
  ['landuse_residential', 'fill-color', 'residential'],
  ['park', 'fill-color', 'park'],
  ['landcover_wood', 'fill-color', 'wood'],
  ['water', 'fill-color', 'water'],
  ['waterway', 'line-color', 'water'],
  ['building', 'fill-color', 'block'],
  ['building', 'fill-outline-color', 'edge'],
  ['road_area_pier', 'fill-color', 'ground'],
  ['road_pier', 'line-color', 'ground'],
  ['highway_path', 'line-color', 'path'],
  ['highway_minor', 'line-color', 'street'],
  ['highway_major_casing', 'line-color', 'casing'],
  ['highway_major_inner', 'line-color', 'boulevard'],
  ['highway_major_subtle', 'line-color', 'boulevardSoft'],
  ['highway_motorway_casing', 'line-color', 'casing'],
  ['highway_motorway_inner', 'line-color', 'boulevard'],
  ['highway_motorway_subtle', 'line-color', 'boulevardSoft'],
  ['highway_motorway_bridge_casing', 'line-color', 'casing'],
  ['highway_motorway_bridge_inner', 'line-color', 'boulevard'],
  ['tunnel_motorway_casing', 'line-color', 'casing'],
  ['tunnel_motorway_inner', 'line-color', 'boulevardSoft'],
  ['railway', 'line-color', 'rail'],
  ['railway_transit', 'line-color', 'rail'],
  ['railway_service', 'line-color', 'rail'],
  ['railway_dashline', 'line-color', 'ground'],
  ['railway_transit_dashline', 'line-color', 'ground'],
  ['railway_service_dashline', 'line-color', 'ground'],
  ['boundary_3', 'line-color', 'edge'],
  ['highway-name-path', 'text-color', 'label'],
  ['highway-name-path', 'text-halo-color', 'halo'],
  ['highway-name-minor', 'text-color', 'label'],
  ['highway-name-minor', 'text-halo-color', 'halo'],
  ['highway-name-major', 'text-color', 'label'],
  ['highway-name-major', 'text-halo-color', 'halo'],
  ['water_name_point_label', 'text-color', 'waterLabel'],
  ['water_name_line_label', 'text-color', 'waterLabel'],
  ['label_other', 'text-color', 'place'],
  ['label_other', 'text-halo-color', 'halo'],
  ['label_village', 'text-color', 'place'],
  ['label_village', 'text-halo-color', 'halo'],
  ['label_town', 'text-color', 'place'],
  ['label_town', 'text-halo-color', 'halo'],
  ['label_city', 'text-color', 'place'],
  ['label_city', 'text-halo-color', 'halo'],
];

/**
 * Layers left out of the night map: street and place names would crowd the zone's own
 * labels, and the white road-number shields read as stray UI, clipped at the card's edges.
 */
const HIDDEN: Record<MapTheme, readonly string[]> = {
  cream: [],
  night: [
    'highway-shield-non-us',
    'highway-shield-us-interstate',
    'road_shield_us',
    'airport',
    'highway-name-path',
    'highway-name-minor',
    'label_other',
    'label_village',
    'label_town',
    'label_city',
    'label_city_capital',
    'waterway_line_label',
  ],
};

/** Apply a theme to a loaded Positron style. */
export function applyMapTheme(map: MapLibreMap, theme: MapTheme): void {
  const palette = PALETTES[theme];
  for (const [layer, prop, key] of PAINT) {
    if (map.getLayer(layer)) {
      map.setPaintProperty(layer, prop, palette[key]);
    }
  }
  for (const layer of HIDDEN[theme]) {
    if (map.getLayer(layer)) {
      map.setLayoutProperty(layer, 'visibility', 'none');
    }
  }
}
