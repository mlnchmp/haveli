/**
 * Recolours OpenFreeMap's "Positron" style into the Haveli palette: a warm cream
 * ground, sand blocks, sage parks, muted water and white streets, so the map sits
 * on the find-us section like the prototype's drawn map.
 * Map-only colours (not design tokens), taken from the prototype's map.
 */
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

const GROUND = '#ede3d2';
const BLOCK = '#e3d6c0';
const EDGE = '#d5c6ad';
const STREET = '#fbf9f5';
const BOULEVARD = '#f1dfb7';
const PARK = '#c9d2ae';
const WATER = '#b9cdd0';
const LABEL = '#6e6252';
const PLACE = '#4a4038';
const HALO = '#f5efe6';

/** [layer id, paint property, value]. Layers missing from the style are skipped. */
export const MAP_PAINT: readonly [string, string, string][] = [
  ['background', 'background-color', GROUND],
  ['landuse_residential', 'fill-color', '#e8dcc7'],
  ['park', 'fill-color', '#d3d8b6'],
  ['landcover_wood', 'fill-color', PARK],
  ['water', 'fill-color', WATER],
  ['waterway', 'line-color', WATER],
  ['building', 'fill-color', BLOCK],
  ['building', 'fill-outline-color', EDGE],
  ['road_area_pier', 'fill-color', GROUND],
  ['road_pier', 'line-color', GROUND],
  ['highway_path', 'line-color', '#e6dac4'],
  ['highway_minor', 'line-color', STREET],
  ['highway_major_casing', 'line-color', EDGE],
  ['highway_major_inner', 'line-color', BOULEVARD],
  ['highway_major_subtle', 'line-color', '#e6d6b8'],
  ['highway_motorway_casing', 'line-color', EDGE],
  ['highway_motorway_inner', 'line-color', BOULEVARD],
  ['highway_motorway_subtle', 'line-color', '#e6d6b8'],
  ['highway_motorway_bridge_casing', 'line-color', EDGE],
  ['highway_motorway_bridge_inner', 'line-color', BOULEVARD],
  ['tunnel_motorway_casing', 'line-color', EDGE],
  ['tunnel_motorway_inner', 'line-color', '#efe6d6'],
  ['railway', 'line-color', EDGE],
  ['railway_transit', 'line-color', EDGE],
  ['railway_service', 'line-color', EDGE],
  ['railway_dashline', 'line-color', GROUND],
  ['railway_transit_dashline', 'line-color', GROUND],
  ['railway_service_dashline', 'line-color', GROUND],
  ['boundary_3', 'line-color', EDGE],
  ['highway-name-path', 'text-color', LABEL],
  ['highway-name-path', 'text-halo-color', HALO],
  ['highway-name-minor', 'text-color', LABEL],
  ['highway-name-minor', 'text-halo-color', HALO],
  ['highway-name-major', 'text-color', LABEL],
  ['highway-name-major', 'text-halo-color', HALO],
  ['water_name_point_label', 'text-color', '#5d7a80'],
  ['water_name_line_label', 'text-color', '#5d7a80'],
  ['label_other', 'text-color', PLACE],
  ['label_other', 'text-halo-color', HALO],
  ['label_village', 'text-color', PLACE],
  ['label_village', 'text-halo-color', HALO],
  ['label_town', 'text-color', PLACE],
  ['label_town', 'text-halo-color', HALO],
  ['label_city', 'text-color', PLACE],
  ['label_city', 'text-halo-color', HALO],
];
