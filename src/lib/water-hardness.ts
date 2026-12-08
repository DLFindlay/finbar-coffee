/**
 * US water hardness by state, for brewing-relevance (water hardness affects extraction and scale
 * buildup in kettles/machines). Primary source: TapWaterData's "Water Hardness Across the US" dataset
 * (tapwaterdata.com/water-hardness), state medians computed from 4,855 measured US cities out of
 * 18,737 tracked, built from utility-reported water-quality data and the EPA/USGS Water Quality
 * Portal. Last updated 2026-09-13; dataset CC BY 4.0. USGS classification bands (soft/moderately
 * hard/hard/very hard) as presented on the same page.
 */
export const HARDNESS_SOURCE = {
  publisher: 'TapWaterData',
  name: 'Water Hardness Across the US',
  url: 'https://www.tapwaterdata.com/water-hardness',
  updated: '2026-09-13',
  measuredCities: 4855,
  totalTracked: 18737,
};

export type HardnessClass = 'Soft' | 'Moderately hard' | 'Hard' | 'Very hard';

export const HARDNESS_BANDS: { label: HardnessClass; mgL: string; gpg: string }[] = [
  { label: 'Soft', mgL: '0–60', gpg: '0.0–3.5' },
  { label: 'Moderately hard', mgL: '60–120', gpg: '3.5–7.0' },
  { label: 'Hard', mgL: '120–180', gpg: '7.0–10.5' },
  { label: 'Very hard', mgL: '>180', gpg: '>10.5' },
];

export type StateHardness = {
  state: string;
  lat: number;
  lon: number;
  mgL: number;
  gpg: number;
  classification: HardnessClass;
  measuredCities: number;
};

// State centroids are approximate (used only to position a schematic dot, not for precise mapping).
export const STATE_HARDNESS: StateHardness[] = [
  { state: 'Alabama', lat: 32.8, lon: -86.8, mgL: 58.0, gpg: 3.4, classification: 'Soft', measuredCities: 250 },
  { state: 'Alaska', lat: 64.2, lon: -149.5, mgL: 116.7, gpg: 6.8, classification: 'Moderately hard', measuredCities: 2 },
  { state: 'Arizona', lat: 34.2, lon: -111.7, mgL: 158.0, gpg: 9.2, classification: 'Hard', measuredCities: 27 },
  { state: 'Arkansas', lat: 34.9, lon: -92.4, mgL: 37.9, gpg: 2.2, classification: 'Soft', measuredCities: 126 },
  { state: 'California', lat: 37.2, lon: -119.4, mgL: 98.4, gpg: 5.8, classification: 'Moderately hard', measuredCities: 603 },
  { state: 'Colorado', lat: 39.0, lon: -105.5, mgL: 96.0, gpg: 5.6, classification: 'Moderately hard', measuredCities: 79 },
  { state: 'Connecticut', lat: 41.6, lon: -72.7, mgL: 52.6, gpg: 3.1, classification: 'Soft', measuredCities: 45 },
  { state: 'Delaware', lat: 39.0, lon: -75.5, mgL: 37.7, gpg: 2.2, classification: 'Soft', measuredCities: 12 },
  { state: 'District of Columbia', lat: 38.9, lon: -77.0, mgL: 117.0, gpg: 6.8, classification: 'Moderately hard', measuredCities: 1 },
  { state: 'Florida', lat: 28.5, lon: -82.0, mgL: 86.8, gpg: 5.1, classification: 'Moderately hard', measuredCities: 84 },
  { state: 'Georgia', lat: 32.9, lon: -83.4, mgL: 27.4, gpg: 1.6, classification: 'Soft', measuredCities: 62 },
  { state: 'Hawaii', lat: 20.5, lon: -156.4, mgL: 90.9, gpg: 5.3, classification: 'Moderately hard', measuredCities: 5 },
  { state: 'Idaho', lat: 44.3, lon: -114.6, mgL: 121.0, gpg: 7.1, classification: 'Hard', measuredCities: 27 },
  { state: 'Illinois', lat: 40.3, lon: -89.0, mgL: 157.0, gpg: 9.2, classification: 'Hard', measuredCities: 160 },
  { state: 'Indiana', lat: 39.9, lon: -86.3, mgL: 135.0, gpg: 7.9, classification: 'Hard', measuredCities: 19 },
  { state: 'Iowa', lat: 42.0, lon: -93.5, mgL: 127.0, gpg: 7.4, classification: 'Hard', measuredCities: 16 },
  { state: 'Kansas', lat: 38.5, lon: -98.4, mgL: 247.0, gpg: 14.4, classification: 'Very hard', measuredCities: 118 },
  { state: 'Kentucky', lat: 37.5, lon: -85.3, mgL: 110.0, gpg: 6.4, classification: 'Moderately hard', measuredCities: 57 },
  { state: 'Louisiana', lat: 31.0, lon: -92.0, mgL: 99.0, gpg: 5.8, classification: 'Moderately hard', measuredCities: 13 },
  { state: 'Maine', lat: 45.4, lon: -69.2, mgL: 22.8, gpg: 1.3, classification: 'Soft', measuredCities: 63 },
  { state: 'Maryland', lat: 39.0, lon: -76.7, mgL: 81.0, gpg: 4.7, classification: 'Moderately hard', measuredCities: 16 },
  { state: 'Massachusetts', lat: 42.3, lon: -71.8, mgL: 45.9, gpg: 2.7, classification: 'Soft', measuredCities: 202 },
  { state: 'Michigan', lat: 44.3, lon: -85.4, mgL: 216.0, gpg: 12.6, classification: 'Very hard', measuredCities: 189 },
  { state: 'Minnesota', lat: 46.3, lon: -94.3, mgL: 160.0, gpg: 9.4, classification: 'Hard', measuredCities: 41 },
  { state: 'Mississippi', lat: 32.7, lon: -89.7, mgL: 37.5, gpg: 2.2, classification: 'Soft', measuredCities: 3 },
  { state: 'Missouri', lat: 38.5, lon: -92.5, mgL: 178.1, gpg: 10.4, classification: 'Hard', measuredCities: 262 },
  { state: 'Montana', lat: 47.0, lon: -109.6, mgL: 159.0, gpg: 9.3, classification: 'Hard', measuredCities: 11 },
  { state: 'Nebraska', lat: 41.5, lon: -99.8, mgL: 297.5, gpg: 17.4, classification: 'Very hard', measuredCities: 6 },
  { state: 'Nevada', lat: 39.3, lon: -116.6, mgL: 120.0, gpg: 7.0, classification: 'Moderately hard', measuredCities: 25 },
  { state: 'New Hampshire', lat: 43.7, lon: -71.6, mgL: 31.0, gpg: 1.8, classification: 'Soft', measuredCities: 5 },
  { state: 'New Jersey', lat: 40.1, lon: -74.7, mgL: 92.8, gpg: 5.4, classification: 'Moderately hard', measuredCities: 170 },
  { state: 'New Mexico', lat: 34.5, lon: -106.1, mgL: 87.5, gpg: 5.1, classification: 'Moderately hard', measuredCities: 10 },
  { state: 'New York', lat: 42.9, lon: -75.5, mgL: 48.6, gpg: 2.8, classification: 'Soft', measuredCities: 79 },
  { state: 'North Carolina', lat: 35.6, lon: -79.4, mgL: 29.7, gpg: 1.7, classification: 'Soft', measuredCities: 35 },
  { state: 'North Dakota', lat: 47.5, lon: -100.5, mgL: 133.2, gpg: 7.8, classification: 'Hard', measuredCities: 3 },
  { state: 'Ohio', lat: 40.4, lon: -82.8, mgL: 111.0, gpg: 6.5, classification: 'Moderately hard', measuredCities: 93 },
  { state: 'Oklahoma', lat: 35.5, lon: -97.5, mgL: 135.0, gpg: 7.9, classification: 'Hard', measuredCities: 12 },
  { state: 'Oregon', lat: 43.9, lon: -120.6, mgL: 22.6, gpg: 1.3, classification: 'Soft', measuredCities: 39 },
  { state: 'Pennsylvania', lat: 40.9, lon: -77.7, mgL: 90.0, gpg: 5.3, classification: 'Moderately hard', measuredCities: 361 },
  { state: 'Rhode Island', lat: 41.7, lon: -71.5, mgL: 42.3, gpg: 2.5, classification: 'Soft', measuredCities: 10 },
  { state: 'South Carolina', lat: 33.9, lon: -80.9, mgL: 40.9, gpg: 2.4, classification: 'Soft', measuredCities: 19 },
  { state: 'South Dakota', lat: 44.4, lon: -100.2, mgL: 121.5, gpg: 7.1, classification: 'Hard', measuredCities: 2 },
  { state: 'Tennessee', lat: 35.9, lon: -86.4, mgL: 74.1, gpg: 4.3, classification: 'Moderately hard', measuredCities: 27 },
  { state: 'Texas', lat: 31.5, lon: -99.3, mgL: 97.0, gpg: 5.7, classification: 'Moderately hard', measuredCities: 866 },
  { state: 'Utah', lat: 39.4, lon: -111.6, mgL: 188.0, gpg: 11.0, classification: 'Very hard', measuredCities: 43 },
  { state: 'Vermont', lat: 44.0, lon: -72.7, mgL: 66.9, gpg: 3.9, classification: 'Moderately hard', measuredCities: 9 },
  { state: 'Virginia', lat: 37.5, lon: -78.8, mgL: 65.2, gpg: 3.8, classification: 'Moderately hard', measuredCities: 164 },
  { state: 'Washington', lat: 47.4, lon: -120.5, mgL: 39.4, gpg: 2.3, classification: 'Soft', measuredCities: 191 },
  { state: 'West Virginia', lat: 38.6, lon: -80.6, mgL: 117.0, gpg: 6.8, classification: 'Moderately hard', measuredCities: 9 },
  { state: 'Wisconsin', lat: 44.6, lon: -89.9, mgL: 218.5, gpg: 12.8, classification: 'Very hard', measuredCities: 180 },
  { state: 'Wyoming', lat: 43.0, lon: -107.5, mgL: 106.2, gpg: 6.2, classification: 'Moderately hard', measuredCities: 4 },
];
