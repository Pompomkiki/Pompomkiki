import { reports as seedReports, stations as seedStations, subscriptions as seedSubscriptions } from '../data/mock-data.js';
import { haversineKm } from './utils.js';

const stations = structuredClone(seedStations);
const reports = structuredClone(seedReports);
const subscriptions = structuredClone(seedSubscriptions);

function statusRank(status) {
  return { available: 0, low: 1, predicted_low: 2, out: 3 }[status] ?? 4;
}

function calculateFuelStatus(station, fuelType) {
  const ownerEntry = station.currentStatus.find((item) => item.fuelType === fuelType);
  const recentReports = reports
    .filter((report) => report.stationId === station.id && report.fuelType === fuelType)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 12);

  const totals = { available: 0, low: 0, out: 0 };
  if (ownerEntry && ownerEntry.status !== 'predicted_low') {
    totals[ownerEntry.status] += ownerEntry.ownerVerified ? 4 : 1;
  }

  for (const report of recentReports) {
    totals[report.status] += report.confidenceScore;
  }

  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const winner = sorted[0]?.[0] ?? 'out';
  const lastUpdated = recentReports[0]?.timestamp ?? ownerEntry?.lastUpdated ?? station.lastUpdated;
  const totalWeight = Object.values(totals).reduce((sum, value) => sum + value, 0) || 1;
  const matchingSignals = recentReports.filter((report) => report.status === winner).length + (ownerEntry?.status === winner ? 1 : 0);
  const confidenceScore = Math.round((totals[winner] / totalWeight) * 100);
  const trendWindow = recentReports.slice(0, 3);
  const predictedLow =
    winner === 'available' &&
    trendWindow.length >= 3 &&
    trendWindow.every((report) => report.status === 'low' || report.status === 'out');

  return {
    fuelType,
    status: predictedLow ? 'predicted_low' : winner,
    confidenceScore,
    ownerVerified: Boolean(ownerEntry?.ownerVerified),
    matchingSignals,
    lastUpdated,
    validated: matchingSignals >= 3
  };
}

function recalculateStation(station) {
  station.currentStatus = station.fuelTypes.map((fuelType) => calculateFuelStatus(station, fuelType));
  station.overallStatus = station.currentStatus.some((item) => item.status === 'available')
    ? 'available'
    : station.currentStatus.some((item) => item.status === 'low' || item.status === 'predicted_low')
      ? 'low'
      : 'out';
  station.lastUpdated = station.currentStatus
    .map((item) => item.lastUpdated)
    .sort((a, b) => new Date(b) - new Date(a))[0] || station.lastUpdated;
  return station;
}

export function listStations({ fuelType, sort = 'distance', lat = 18.1446, lng = 100.1403, q = '' } = {}) {
  const normalizedQuery = q.trim().toLowerCase();
  const result = stations
    .map((station) => recalculateStation(station))
    .filter((station) => (fuelType ? station.fuelTypes.includes(fuelType) : true))
    .filter((station) =>
      normalizedQuery
        ? `${station.name} ${station.location.district} ${station.location.address}`.toLowerCase().includes(normalizedQuery)
        : true
    )
    .map((station) => ({
      ...station,
      distanceKm: Number(haversineKm(lat, lng, station.location.lat, station.location.lng).toFixed(1))
    }));

  return result.sort((a, b) => {
    if (sort === 'lastUpdated') return new Date(b.lastUpdated) - new Date(a.lastUpdated);
    if (sort === 'availability') return statusRank(a.overallStatus) - statusRank(b.overallStatus);
    return a.distanceKm - b.distanceKm;
  });
}

export function getStation(id) {
  const station = stations.find((entry) => entry.id === id);
  return station ? recalculateStation(station) : null;
}

export function listReports(stationId) {
  return reports
    .filter((report) => (stationId ? report.stationId === stationId : true))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export function createReport(payload) {
  const report = {
    id: `report-${reports.length + 1}`,
    timestamp: new Date().toISOString(),
    confidenceScore: Number(payload.reputationScore || 1),
    userId: payload.userId,
    stationId: payload.stationId,
    fuelType: payload.fuelType,
    status: payload.status,
    gps: payload.gps
  };
  reports.unshift(report);
  return { report, station: getStation(payload.stationId) };
}

export function ownerUpdate(payload) {
  const station = getStation(payload.stationId);
  if (!station) return null;
  const now = new Date().toISOString();

  station.currentStatus = station.currentStatus.map((entry) => {
    const update = payload.updates.find((item) => item.fuelType === entry.fuelType);
    return update
      ? { ...entry, status: update.status, ownerVerified: true, confidenceScore: 100, lastUpdated: now, validated: true }
      : entry;
  });
  station.lastUpdated = now;
  return recalculateStation(station);
}

export function createSubscription(payload) {
  const subscription = {
    id: `subscription-${subscriptions.length + 1}`,
    createdAt: new Date().toISOString(),
    ...payload
  };
  subscriptions.push(subscription);
  return subscription;
}
