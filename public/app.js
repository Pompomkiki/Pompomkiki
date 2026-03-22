const phraeCenter = { lat: 18.1446, lng: 100.1403 };

function badge(status) {
  const labelMap = {
    available: 'Available',
    low: 'Low stock',
    predicted_low: 'Likely to run out soon',
    out: 'Out of stock'
  };
  return `<span class="badge ${status}">${labelMap[status] || status}</span>`;
}

function renderMap(stations) {
  const shell = document.getElementById('mapShell');
  shell.querySelectorAll('.marker, .map-callout').forEach((node) => node.remove());

  const latMin = 17.9;
  const latMax = 18.22;
  const lngMin = 99.78;
  const lngMax = 100.19;

  stations.forEach((station, index) => {
    const x = ((station.location.lng - lngMin) / (lngMax - lngMin)) * 100;
    const y = (1 - (station.location.lat - latMin) / (latMax - latMin)) * 100;
    const marker = document.createElement('div');
    marker.className = `marker ${station.overallStatus}`;
    marker.style.left = `${x}%`;
    marker.style.top = `${y}%`;
    shell.appendChild(marker);

    const callout = document.createElement('div');
    callout.className = 'map-callout';
    callout.style.left = `${Math.min(x + 3, 76)}%`;
    callout.style.top = `${Math.min(y + index * 7, 82)}%`;
    callout.innerHTML = `<strong>${station.name}</strong><div class="tiny">${station.location.district}</div><div style="margin-top:6px">${badge(station.overallStatus)}</div>`;
    shell.appendChild(callout);
  });
}

function stationCard(station) {
  const statuses = station.currentStatus
    .map((fuel) => `
      <div class="status-box">
        <div class="row-between">
          <strong>${fuel.fuelType}</strong>
          ${badge(fuel.status)}
        </div>
        <div class="tiny">Confidence ${fuel.confidenceScore}% · ${fuel.validated ? 'Validated' : 'Needs more confirmations'}</div>
      </div>
    `)
    .join('');

  return `
    <article class="station-card">
      <div class="station-card-header">
        <div>
          <div class="row-between" style="justify-content:flex-start; gap:8px; flex-wrap:wrap;">
            <h3 class="station-title">${station.name}</h3>
            ${station.featured ? '<span class="tag">Featured station</span>' : ''}
          </div>
          <div class="station-meta">${station.brand} · ${station.location.district} · ${station.distanceKm.toFixed(1)} km away</div>
        </div>
        ${badge(station.overallStatus)}
      </div>
      <div class="status-grid">${statuses}</div>
      <div class="top-actions" style="margin-top:16px;">
        <div class="station-meta">Updated ${new Date(station.lastUpdated).toLocaleString('en-GB', { timeZone: 'Asia/Bangkok' })}</div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <a class="button primary" href="/stations?id=${station.id}">View details</a>
          <a class="button outline" href="https://www.google.com/maps/dir/?api=1&destination=${station.location.lat},${station.location.lng}" target="_blank" rel="noreferrer">Navigate</a>
        </div>
      </div>
    </article>
  `;
}

async function loadStations() {
  const fuelType = document.getElementById('fuelFilter').value;
  const sort = document.getElementById('sortFilter').value;
  const q = document.getElementById('searchInput').value.trim();
  const url = new URL('/api/stations', window.location.origin);
  url.searchParams.set('sort', sort);
  url.searchParams.set('lat', String(phraeCenter.lat));
  url.searchParams.set('lng', String(phraeCenter.lng));
  if (fuelType) url.searchParams.set('fuelType', fuelType);
  if (q) url.searchParams.set('q', q);
  const response = await fetch(url);
  const payload = await response.json();
  document.getElementById('metricStations').textContent = payload.stations.length;
  document.getElementById('stationList').innerHTML = payload.stations.map(stationCard).join('');
  renderMap(payload.stations);
}

document.getElementById('fuelFilter').addEventListener('change', loadStations);
document.getElementById('sortFilter').addEventListener('change', loadStations);
document.getElementById('searchInput').addEventListener('input', loadStations);

loadStations();
