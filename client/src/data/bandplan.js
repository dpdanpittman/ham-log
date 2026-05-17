// US Amateur Radio Band Plan Data
// Based on FCC Part 97 and ARRL Band Plans

// License class abbreviations: T=Technician, G=General, E=Extra, N=Novice (legacy), A=Advanced (legacy)

export const BAND_PLAN = {
  '160m': {
    name: '160 Meters',
    range: [1.8, 2.0],
    wavelength: '160m',
    propagation: 'Night-time band. Best DX from sunset to sunrise. Regional during day.',
    segments: [
      { start: 1.8, end: 2.0, modes: ['CW'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 1.8, end: 2.0, modes: ['RTTY', 'Data'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 1.8, end: 2.0, modes: ['Phone'], classes: ['E', 'A', 'G'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 1.818, usage: 'QRP CW calling' },
      { freq: 1.838, usage: 'PSK31/Digital' },
      { freq: 1.840, usage: 'FT8' },
      { freq: 1.910, usage: 'SSB QRP calling' },
    ],
    notes: [
      'Avoid 1.800-1.810 MHz (shared with Radiolocation)',
      'ARRL suggests CW below 1.843, Phone above 1.843',
    ],
  },

  '80m': {
    name: '80 Meters',
    range: [3.5, 4.0],
    wavelength: '80m',
    propagation: 'Regional by day, long-distance at night. Popular for nets and ragchewing.',
    segments: [
      { start: 3.5, end: 3.6, modes: ['CW'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 3.525, end: 3.6, modes: ['RTTY', 'Data'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 3.6, end: 3.7, modes: ['RTTY', 'Data'], classes: ['E'], power: 1500 },
      { start: 3.6, end: 3.7, modes: ['Phone'], classes: ['E'], power: 1500 },
      { start: 3.7, end: 3.8, modes: ['Phone'], classes: ['E', 'A'], power: 1500 },
      { start: 3.8, end: 4.0, modes: ['Phone'], classes: ['E', 'A', 'G'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 3.560, usage: 'QRP CW calling' },
      { freq: 3.573, usage: 'FT8' },
      { freq: 3.580, usage: 'PSK31' },
      { freq: 3.885, usage: 'AM calling' },
      { freq: 3.916, usage: '75m Phone Net' },
      { freq: 3.985, usage: 'ARRL HQ station W1AW' },
    ],
    notes: [
      'Extra class has exclusive use of 3.600-3.700 MHz phone',
      'Popular for regional nets and ragchewing',
    ],
  },

  '60m': {
    name: '60 Meters',
    range: [5.3305, 5.4035],
    wavelength: '60m',
    propagation: 'Similar to 80m/40m. Good for NVIS propagation.',
    segments: [
      { start: 5.3305, end: 5.3305, modes: ['USB', 'CW', 'Data'], classes: ['E', 'A', 'G'], power: 100, channel: 1 },
      { start: 5.3465, end: 5.3465, modes: ['USB', 'CW', 'Data'], classes: ['E', 'A', 'G'], power: 100, channel: 2 },
      { start: 5.3570, end: 5.3570, modes: ['USB', 'CW', 'Data'], classes: ['E', 'A', 'G'], power: 100, channel: 3 },
      { start: 5.3715, end: 5.3715, modes: ['USB', 'CW', 'Data'], classes: ['E', 'A', 'G'], power: 100, channel: 4 },
      { start: 5.4035, end: 5.4035, modes: ['USB', 'CW', 'Data'], classes: ['E', 'A', 'G'], power: 100, channel: 5 },
    ],
    commonFreqs: [
      { freq: 5.3305, usage: 'Channel 1 center' },
      { freq: 5.3465, usage: 'Channel 2 center' },
      { freq: 5.3570, usage: 'Channel 3 center' },
      { freq: 5.3715, usage: 'Channel 4 center' },
      { freq: 5.4035, usage: 'Channel 5 center' },
    ],
    notes: [
      'Channelized band - USB only',
      '100W ERP maximum',
      '2.8 kHz bandwidth max',
      'Shared with US Government',
    ],
  },

  '40m': {
    name: '40 Meters',
    range: [7.0, 7.3],
    wavelength: '40m',
    propagation: 'Excellent all-around band. Regional day, DX at night.',
    segments: [
      { start: 7.0, end: 7.125, modes: ['CW'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 7.025, end: 7.125, modes: ['RTTY', 'Data'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 7.125, end: 7.175, modes: ['Phone'], classes: ['E'], power: 1500 },
      { start: 7.175, end: 7.3, modes: ['Phone'], classes: ['E', 'A', 'G'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 7.030, usage: 'QRP CW calling' },
      { freq: 7.040, usage: 'RTTY DX' },
      { freq: 7.070, usage: 'PSK31' },
      { freq: 7.074, usage: 'FT8' },
      { freq: 7.078, usage: 'FT4' },
      { freq: 7.185, usage: 'IRLP/Echolink' },
      { freq: 7.290, usage: 'AM calling' },
    ],
    notes: [
      'Very popular DX band',
      'Extra class exclusive: 7.125-7.175 MHz',
      'Broadcast interference possible below 7.2 MHz',
    ],
  },

  '30m': {
    name: '30 Meters',
    range: [10.1, 10.15],
    wavelength: '30m',
    propagation: 'Excellent DX band. Good propagation day and night.',
    segments: [
      { start: 10.1, end: 10.15, modes: ['CW', 'RTTY', 'Data'], classes: ['E', 'A', 'G'], power: 200 },
    ],
    commonFreqs: [
      { freq: 10.106, usage: 'QRP CW calling' },
      { freq: 10.130, usage: 'RTTY' },
      { freq: 10.136, usage: 'FT8' },
      { freq: 10.140, usage: 'PSK31' },
    ],
    notes: [
      'CW and digital only - NO PHONE',
      '200W PEP maximum',
      'Shared with Fixed service',
      'Very popular for digital modes',
    ],
  },

  '20m': {
    name: '20 Meters',
    range: [14.0, 14.35],
    wavelength: '20m',
    propagation: 'Primary DX band. Excellent worldwide propagation during daylight hours.',
    segments: [
      { start: 14.0, end: 14.15, modes: ['CW'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 14.025, end: 14.15, modes: ['RTTY', 'Data'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 14.15, end: 14.175, modes: ['Phone'], classes: ['E'], power: 1500 },
      { start: 14.175, end: 14.225, modes: ['Phone'], classes: ['E', 'A'], power: 1500 },
      { start: 14.225, end: 14.35, modes: ['Phone'], classes: ['E', 'A', 'G'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 14.060, usage: 'QRP CW calling' },
      { freq: 14.070, usage: 'PSK31' },
      { freq: 14.074, usage: 'FT8' },
      { freq: 14.078, usage: 'FT4' },
      { freq: 14.100, usage: 'NCDXF beacons' },
      { freq: 14.230, usage: 'SSTV' },
      { freq: 14.286, usage: 'AM calling' },
      { freq: 14.300, usage: 'Maritime Mobile Net' },
    ],
    notes: [
      'Best DX band - open almost every day',
      'Extra exclusive: 14.150-14.175 MHz',
      'Advanced/Extra: 14.175-14.225 MHz',
    ],
  },

  '17m': {
    name: '17 Meters',
    range: [18.068, 18.168],
    wavelength: '17m',
    propagation: 'Similar to 20m but less crowded. Good DX potential.',
    segments: [
      { start: 18.068, end: 18.11, modes: ['CW'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 18.068, end: 18.11, modes: ['RTTY', 'Data'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 18.11, end: 18.168, modes: ['Phone'], classes: ['E', 'A', 'G'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 18.086, usage: 'PSK31' },
      { freq: 18.095, usage: 'IARU Region 1 QRP' },
      { freq: 18.100, usage: 'FT8' },
      { freq: 18.104, usage: 'FT4' },
      { freq: 18.110, usage: 'NCDXF beacons' },
    ],
    notes: [
      'WARC band - no contests',
      'All license classes have full privileges',
      'Less crowded than 20m',
    ],
  },

  '15m': {
    name: '15 Meters',
    range: [21.0, 21.45],
    wavelength: '15m',
    propagation: 'Excellent DX during solar maximum. Follows 11-year solar cycle.',
    segments: [
      { start: 21.0, end: 21.2, modes: ['CW'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 21.025, end: 21.2, modes: ['RTTY', 'Data'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 21.2, end: 21.225, modes: ['Phone'], classes: ['E'], power: 1500 },
      { start: 21.225, end: 21.275, modes: ['Phone'], classes: ['E', 'A'], power: 1500 },
      { start: 21.275, end: 21.45, modes: ['Phone'], classes: ['E', 'A', 'G'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 21.060, usage: 'QRP CW calling' },
      { freq: 21.070, usage: 'PSK31' },
      { freq: 21.074, usage: 'FT8' },
      { freq: 21.078, usage: 'FT4' },
      { freq: 21.150, usage: 'NCDXF beacons' },
      { freq: 21.340, usage: 'SSTV' },
    ],
    notes: [
      'Strongly affected by solar cycle',
      'Extra exclusive: 21.200-21.225 MHz',
      'Excellent DX during high sunspot numbers',
    ],
  },

  '12m': {
    name: '12 Meters',
    range: [24.89, 24.99],
    wavelength: '12m',
    propagation: 'Similar to 10m. Good DX during solar maximum.',
    segments: [
      { start: 24.89, end: 24.93, modes: ['CW'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 24.89, end: 24.93, modes: ['RTTY', 'Data'], classes: ['E', 'A', 'G'], power: 1500 },
      { start: 24.93, end: 24.99, modes: ['Phone'], classes: ['E', 'A', 'G'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 24.906, usage: 'PSK31' },
      { freq: 24.915, usage: 'FT8' },
      { freq: 24.919, usage: 'FT4' },
      { freq: 24.930, usage: 'NCDXF beacons' },
    ],
    notes: [
      'WARC band - no contests',
      'All license classes have full privileges',
      'Propagation similar to 10m',
    ],
  },

  '10m': {
    name: '10 Meters',
    range: [28.0, 29.7],
    wavelength: '10m',
    propagation: 'Outstanding DX during solar max. Sporadic E can open band anytime.',
    segments: [
      { start: 28.0, end: 28.3, modes: ['CW'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 28.0, end: 28.3, modes: ['RTTY', 'Data'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 28.3, end: 28.5, modes: ['Phone'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 28.5, end: 29.7, modes: ['Phone'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 29.0, end: 29.2, modes: ['AM'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 29.5, end: 29.7, modes: ['FM', 'Repeater'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 28.060, usage: 'QRP CW calling' },
      { freq: 28.074, usage: 'FT8' },
      { freq: 28.078, usage: 'FT4' },
      { freq: 28.120, usage: 'PSK31' },
      { freq: 28.200, usage: 'NCDXF beacons' },
      { freq: 28.385, usage: 'SSB calling' },
      { freq: 29.600, usage: 'FM simplex calling' },
    ],
    notes: [
      'Technicians have full privileges',
      'Sporadic E openings possible May-July',
      'FM repeater segment: 29.5-29.7 MHz',
    ],
  },

  '6m': {
    name: '6 Meters',
    range: [50.0, 54.0],
    wavelength: '6m',
    propagation: 'The "Magic Band" - sporadic E, tropospheric, meteor scatter.',
    segments: [
      { start: 50.0, end: 50.1, modes: ['CW', 'Beacons'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 50.1, end: 51.0, modes: ['CW', 'Phone', 'Data'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 51.0, end: 54.0, modes: ['FM', 'Repeater'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 50.090, usage: 'CW/Beacons' },
      { freq: 50.110, usage: 'DX calling' },
      { freq: 50.125, usage: 'SSB calling' },
      { freq: 50.260, usage: 'EME' },
      { freq: 50.313, usage: 'FT8' },
      { freq: 52.525, usage: 'FM simplex calling' },
    ],
    notes: [
      'All Technicians have full privileges',
      'Sporadic E openings provide exciting DX',
      'Good for meteor scatter',
    ],
  },

  '2m': {
    name: '2 Meters',
    range: [144.0, 148.0],
    wavelength: '2m',
    propagation: 'Primarily line-of-sight. Tropospheric ducting, meteor scatter, EME possible.',
    segments: [
      { start: 144.0, end: 144.1, modes: ['CW', 'EME'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 144.1, end: 144.275, modes: ['CW', 'SSB'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 144.275, end: 144.3, modes: ['Beacons'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 144.3, end: 145.5, modes: ['CW', 'SSB', 'FM'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 145.5, end: 146.0, modes: ['FM', 'Digital'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 146.0, end: 148.0, modes: ['FM', 'Repeater'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 144.100, usage: 'EME CW calling' },
      { freq: 144.174, usage: 'FT8' },
      { freq: 144.200, usage: 'SSB calling' },
      { freq: 145.010, usage: 'Packet' },
      { freq: 145.800, usage: 'ISS downlink' },
      { freq: 146.520, usage: 'FM simplex calling' },
      { freq: 146.580, usage: 'Simplex' },
    ],
    notes: [
      'Primary VHF band for hams',
      'All Technicians have full privileges',
      'FM repeaters dominate this band',
    ],
  },

  '70cm': {
    name: '70 Centimeters',
    range: [420.0, 450.0],
    wavelength: '70cm',
    propagation: 'Line-of-sight. Used for repeaters, ATV, satellite.',
    segments: [
      { start: 420.0, end: 426.0, modes: ['Mixed'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 426.0, end: 432.0, modes: ['ATV'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 432.0, end: 433.0, modes: ['EME', 'Weak Signal'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 433.0, end: 435.0, modes: ['Auxiliary Links'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 435.0, end: 438.0, modes: ['Satellite'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
      { start: 438.0, end: 450.0, modes: ['FM', 'Repeater'], classes: ['E', 'A', 'G', 'T'], power: 1500 },
    ],
    commonFreqs: [
      { freq: 432.100, usage: 'EME CW calling' },
      { freq: 432.174, usage: 'FT8' },
      { freq: 433.775, usage: 'ISS packet' },
      { freq: 437.800, usage: 'ISS voice' },
      { freq: 446.000, usage: 'FM simplex calling' },
    ],
    notes: [
      'All Technicians have full privileges',
      'Shared with government radars',
      'Popular for FM repeaters and linking',
    ],
  },
};

// License class colors for visualization
export const LICENSE_COLORS = {
  E: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300', fill: '#9333ea' },
  A: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300', fill: '#2563eb' },
  G: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300', fill: '#16a34a' },
  T: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300', fill: '#ca8a04' },
  N: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300', fill: '#ea580c' },
};

export const LICENSE_NAMES = {
  E: 'Extra',
  A: 'Advanced',
  G: 'General',
  T: 'Technician',
  N: 'Novice',
};

// Mode colors
export const MODE_COLORS = {
  CW: { bg: 'bg-red-100', text: 'text-red-700' },
  Phone: { bg: 'bg-blue-100', text: 'text-blue-700' },
  SSB: { bg: 'bg-blue-100', text: 'text-blue-700' },
  USB: { bg: 'bg-blue-100', text: 'text-blue-700' },
  LSB: { bg: 'bg-blue-100', text: 'text-blue-700' },
  AM: { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  FM: { bg: 'bg-green-100', text: 'text-green-700' },
  RTTY: { bg: 'bg-purple-100', text: 'text-purple-700' },
  Data: { bg: 'bg-purple-100', text: 'text-purple-700' },
  Digital: { bg: 'bg-purple-100', text: 'text-purple-700' },
};

// Band list in order
export const BAND_ORDER = ['160m', '80m', '60m', '40m', '30m', '20m', '17m', '15m', '12m', '10m', '6m', '2m', '70cm'];

// HF bands only
export const HF_BANDS = ['160m', '80m', '60m', '40m', '30m', '20m', '17m', '15m', '12m', '10m'];

// VHF/UHF bands
export const VHF_UHF_BANDS = ['6m', '2m', '70cm'];
