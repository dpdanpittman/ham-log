// Ham radio utility functions

// Frequency to band mapping
const BAND_RANGES = [
  { band: '160m', min: 1.8, max: 2.0 },
  { band: '80m', min: 3.5, max: 4.0 },
  { band: '60m', min: 5.3, max: 5.4 },
  { band: '40m', min: 7.0, max: 7.3 },
  { band: '30m', min: 10.1, max: 10.15 },
  { band: '20m', min: 14.0, max: 14.35 },
  { band: '17m', min: 18.068, max: 18.168 },
  { band: '15m', min: 21.0, max: 21.45 },
  { band: '12m', min: 24.89, max: 24.99 },
  { band: '10m', min: 28.0, max: 29.7 },
  { band: '6m', min: 50.0, max: 54.0 },
  { band: '2m', min: 144.0, max: 148.0 },
  { band: '70cm', min: 420.0, max: 450.0 },
];

export function bandFromFrequency(frequency) {
  const freq = parseFloat(frequency);
  for (const range of BAND_RANGES) {
    if (freq >= range.min && freq <= range.max) {
      return range.band;
    }
  }
  return null;
}

// Common modes
export const MODES = [
  'SSB', 'LSB', 'USB', 'CW', 'AM', 'FM',
  'FT8', 'FT4', 'JS8', 'RTTY', 'PSK31', 'PSK63',
  'SSTV', 'OLIVIA', 'JT65', 'JT9', 'WSPR',
  'DIGITALVOICE', 'HELL', 'MFSK', 'CONTESTIA'
];

// Common bands
export const BANDS = [
  '160m', '80m', '60m', '40m', '30m', '20m',
  '17m', '15m', '12m', '10m', '6m', '2m', '70cm'
];

// Grid square to lat/lon conversion
export function gridToLatLon(grid) {
  if (!grid || grid.length < 4) return null;

  const upper = grid.toUpperCase();

  // First pair (field)
  const lon = (upper.charCodeAt(0) - 65) * 20 - 180;
  const lat = (upper.charCodeAt(1) - 65) * 10 - 90;

  // Second pair (square)
  const lonSquare = parseInt(upper[2]) * 2;
  const latSquare = parseInt(upper[3]);

  let finalLon = lon + lonSquare + 1;
  let finalLat = lat + latSquare + 0.5;

  // Third pair (subsquare) if present
  if (grid.length >= 6) {
    const lonSub = (upper.charCodeAt(4) - 65) * (2 / 24);
    const latSub = (upper.charCodeAt(5) - 65) * (1 / 24);
    finalLon = lon + lonSquare + lonSub + (1 / 24);
    finalLat = lat + latSquare + latSub + (0.5 / 24);
  }

  return { lat: finalLat, lon: finalLon };
}

// Lat/lon to grid square conversion
export function latLonToGrid(lat, lon) {
  const adjustedLon = lon + 180;
  const adjustedLat = lat + 90;

  const field1 = String.fromCharCode(65 + Math.floor(adjustedLon / 20));
  const field2 = String.fromCharCode(65 + Math.floor(adjustedLat / 10));

  const square1 = Math.floor((adjustedLon % 20) / 2);
  const square2 = Math.floor(adjustedLat % 10);

  const subsquare1 = String.fromCharCode(
    65 + Math.floor(((adjustedLon % 20) % 2) * 12)
  );
  const subsquare2 = String.fromCharCode(
    65 + Math.floor((adjustedLat % 10 - square2) * 24)
  );

  return `${field1}${field2}${square1}${square2}${subsquare1.toLowerCase()}${subsquare2.toLowerCase()}`;
}

// DXCC entity list (simplified - major entities)
export const DXCC_ENTITIES = {
  'K': { dxcc: 291, country: 'United States', continent: 'NA' },
  'W': { dxcc: 291, country: 'United States', continent: 'NA' },
  'N': { dxcc: 291, country: 'United States', continent: 'NA' },
  'A': { dxcc: 291, country: 'United States', continent: 'NA' },
  'VE': { dxcc: 1, country: 'Canada', continent: 'NA' },
  'VA': { dxcc: 1, country: 'Canada', continent: 'NA' },
  'G': { dxcc: 223, country: 'England', continent: 'EU' },
  'M': { dxcc: 223, country: 'England', continent: 'EU' },
  '2E': { dxcc: 223, country: 'England', continent: 'EU' },
  'DL': { dxcc: 230, country: 'Germany', continent: 'EU' },
  'DA': { dxcc: 230, country: 'Germany', continent: 'EU' },
  'F': { dxcc: 227, country: 'France', continent: 'EU' },
  'I': { dxcc: 248, country: 'Italy', continent: 'EU' },
  'EA': { dxcc: 281, country: 'Spain', continent: 'EU' },
  'JA': { dxcc: 339, country: 'Japan', continent: 'AS' },
  'VK': { dxcc: 150, country: 'Australia', continent: 'OC' },
  'ZL': { dxcc: 170, country: 'New Zealand', continent: 'OC' },
  'UA': { dxcc: 15, country: 'Russia (European)', continent: 'EU' },
  'PY': { dxcc: 108, country: 'Brazil', continent: 'SA' },
  'LU': { dxcc: 100, country: 'Argentina', continent: 'SA' },
  'ZS': { dxcc: 462, country: 'South Africa', continent: 'AF' },
};

// Simple callsign prefix lookup
export function lookupCallsign(callsign) {
  if (!callsign) return null;

  const upper = callsign.toUpperCase();

  // Try progressively shorter prefixes
  for (let len = 3; len >= 1; len--) {
    const prefix = upper.substring(0, len);
    if (DXCC_ENTITIES[prefix]) {
      return DXCC_ENTITIES[prefix];
    }
  }

  return null;
}

// US State abbreviations
export const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC'
];
