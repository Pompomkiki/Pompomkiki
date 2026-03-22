export const users = [
  { id: 'user-1', name: 'Mali', role: 'user', reputationScore: 4 },
  { id: 'user-2', name: 'Somchai', role: 'user', reputationScore: 3 },
  { id: 'owner-1', name: 'PT Phrae Central Owner', role: 'owner', reputationScore: 10 }
];

export const stations = [
  {
    id: 'station-1',
    name: 'PT Station Phrae Central',
    brand: 'PT',
    location: { lat: 18.1446, lng: 100.1403, district: 'Mueang Phrae', address: 'Yantrakit Kosol Rd, Nai Wiang' },
    fuelTypes: ['Diesel', 'Gasohol 91', 'Gasohol 95', 'E20'],
    currentStatus: [
      { fuelType: 'Diesel', status: 'available', confidenceScore: 96, lastUpdated: '2026-03-22T08:45:00.000Z', ownerVerified: true },
      { fuelType: 'Gasohol 91', status: 'low', confidenceScore: 76, lastUpdated: '2026-03-22T08:42:00.000Z', ownerVerified: false },
      { fuelType: 'Gasohol 95', status: 'available', confidenceScore: 94, lastUpdated: '2026-03-22T08:44:00.000Z', ownerVerified: true },
      { fuelType: 'E20', status: 'available', confidenceScore: 91, lastUpdated: '2026-03-22T08:43:00.000Z', ownerVerified: true }
    ],
    overallStatus: 'available',
    lastUpdated: '2026-03-22T08:45:00.000Z',
    features: ['7-Eleven', 'Coffee', 'ATM'],
    ownerId: 'owner-1',
    featured: true
  },
  {
    id: 'station-2',
    name: 'Bangchak Den Chai Highway',
    brand: 'Bangchak',
    location: { lat: 17.9834, lng: 100.0525, district: 'Den Chai', address: 'Route 11 Frontage Rd, Den Chai' },
    fuelTypes: ['Diesel', 'Gasohol 95', 'E20', 'E85'],
    currentStatus: [
      { fuelType: 'Diesel', status: 'low', confidenceScore: 72, lastUpdated: '2026-03-22T08:12:00.000Z', ownerVerified: false },
      { fuelType: 'Gasohol 95', status: 'available', confidenceScore: 89, lastUpdated: '2026-03-22T08:11:00.000Z', ownerVerified: true },
      { fuelType: 'E20', status: 'predicted_low', confidenceScore: 68, lastUpdated: '2026-03-22T08:08:00.000Z', ownerVerified: false },
      { fuelType: 'E85', status: 'out', confidenceScore: 93, lastUpdated: '2026-03-22T08:09:00.000Z', ownerVerified: true }
    ],
    overallStatus: 'low',
    lastUpdated: '2026-03-22T08:12:00.000Z',
    features: ['Truck parking', 'Cafe'],
    ownerId: 'owner-2',
    featured: false
  },
  {
    id: 'station-3',
    name: 'PTT Long District Hub',
    brand: 'PTT',
    location: { lat: 18.0768, lng: 99.8326, district: 'Long', address: 'Long - Wang Chin Rd' },
    fuelTypes: ['Diesel', 'Gasohol 91', 'Gasohol 95', 'E20', 'E85'],
    currentStatus: [
      { fuelType: 'Diesel', status: 'out', confidenceScore: 90, lastUpdated: '2026-03-22T07:30:00.000Z', ownerVerified: false },
      { fuelType: 'Gasohol 91', status: 'available', confidenceScore: 76, lastUpdated: '2026-03-22T07:50:00.000Z', ownerVerified: false },
      { fuelType: 'Gasohol 95', status: 'available', confidenceScore: 80, lastUpdated: '2026-03-22T07:54:00.000Z', ownerVerified: true },
      { fuelType: 'E20', status: 'low', confidenceScore: 69, lastUpdated: '2026-03-22T07:38:00.000Z', ownerVerified: false },
      { fuelType: 'E85', status: 'available', confidenceScore: 83, lastUpdated: '2026-03-22T07:56:00.000Z', ownerVerified: true }
    ],
    overallStatus: 'available',
    lastUpdated: '2026-03-22T07:56:00.000Z',
    features: ['Rest area', 'ATM'],
    ownerId: 'owner-3',
    featured: false
  }
];

export const reports = [
  { id: 'report-1', userId: 'user-1', stationId: 'station-1', fuelType: 'Gasohol 91', status: 'low', timestamp: '2026-03-22T08:42:00.000Z', confidenceScore: 4, gps: { lat: 18.1441, lng: 100.1402 } },
  { id: 'report-2', userId: 'user-2', stationId: 'station-2', fuelType: 'E20', status: 'low', timestamp: '2026-03-22T08:01:00.000Z', confidenceScore: 3, gps: { lat: 17.9836, lng: 100.0524 } },
  { id: 'report-3', userId: 'user-1', stationId: 'station-2', fuelType: 'E20', status: 'out', timestamp: '2026-03-22T07:59:00.000Z', confidenceScore: 4, gps: { lat: 17.9838, lng: 100.0526 } },
  { id: 'report-4', userId: 'user-1', stationId: 'station-3', fuelType: 'Diesel', status: 'out', timestamp: '2026-03-22T07:30:00.000Z', confidenceScore: 4, gps: { lat: 18.0765, lng: 99.8325 } },
  { id: 'report-5', userId: 'user-2', stationId: 'station-3', fuelType: 'E20', status: 'low', timestamp: '2026-03-22T07:32:00.000Z', confidenceScore: 3, gps: { lat: 18.0763, lng: 99.8323 } }
];

export const subscriptions = [
  { id: 'subscription-1', userId: 'user-1', stationId: 'station-3', fuelType: 'Diesel', createdAt: '2026-03-22T07:35:00.000Z' }
];
