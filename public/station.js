function badge(status) {
  const labelMap = {
    available: 'Available',
    low: 'Low stock',
    predicted_low: 'Likely to run out soon',
    out: 'Out of stock'
  };
  return `<span class="badge ${status}">${labelMap[status] || status}</span>`;
}

async function getGps() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({ lat: 18.1446, lng: 100.1403 });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
      () => resolve({ lat: 18.1446, lng: 100.1403 }),
      { enableHighAccuracy: true, timeout: 4000 }
    );
  });
}

async function init() {
  const stationId = new URL(window.location.href).searchParams.get('id');
  if (!stationId) {
    document.getElementById('stationPage').innerHTML = '<div class="notice">Missing station id.</div>';
    return;
  }

  const response = await fetch(`/api/stations/${stationId}`);
  const payload = await response.json();
  if (!response.ok) {
    document.getElementById('stationPage').innerHTML = `<div class="notice">${payload.error}</div>`;
    return;
  }

  const station = payload.station;
  const statuses = station.currentStatus.map((fuel) => `
    <div class="status-box">
      <div class="row-between">
        <strong>${fuel.fuelType}</strong>
        ${badge(fuel.status)}
      </div>
      <div class="tiny">Confidence ${fuel.confidenceScore}% · ${fuel.validated ? 'Validated (≥3)' : 'Pending validation'}</div>
    </div>
  `).join('');

  const reports = payload.reports.map((report) => `
    <div class="report-item">
      <div class="row-between"><strong>${report.fuelType}</strong><span class="tiny">${new Date(report.timestamp).toLocaleString('en-GB', { timeZone: 'Asia/Bangkok' })}</span></div>
      <div class="tiny">Status ${report.status} · Reputation weight ${report.confidenceScore}</div>
    </div>
  `).join('');

  document.getElementById('stationPage').innerHTML = `
    <section class="stack">
      <div class="card">
        <div class="station-card-header">
          <div>
            <h1 style="margin:0 0 8px;">${station.name}</h1>
            <div class="muted">${station.location.address}, ${station.location.district}, Phrae</div>
          </div>
          ${badge(station.overallStatus)}
        </div>
        <div class="status-grid">${statuses}</div>
        <div class="top-actions" style="margin-top:16px;">
          <a class="button primary" href="https://www.google.com/maps/dir/?api=1&destination=${station.location.lat},${station.location.lng}" target="_blank" rel="noreferrer">Navigate now</a>
          <button class="button outline" id="notifyButton">Notify when fuel returns</button>
        </div>
      </div>
      <div class="card">
        <h2 class="section-title">Recent reports</h2>
        <div class="report-list">${reports}</div>
      </div>
    </section>
    <section class="stack">
      <div class="card">
        <h2 class="section-title">Smart prediction</h2>
        <p class="muted">The MVP prediction system marks a fuel type as likely to run out soon when the latest weighted trend shifts toward low/out while current stock still looks available.</p>
        <div class="small-grid" style="margin-top: 16px;">
          <div class="notice">Owner updates have 4x priority weight.</div>
          <div class="notice">Need 3 matching confirmations for high confidence.</div>
        </div>
      </div>
      <div class="card stack">
        <div>
          <h2 class="section-title">One-tap report</h2>
          <div class="muted">GPS and timestamp are captured automatically.</div>
        </div>
        <select class="select" id="fuelType"></select>
        <div class="filter-row">
          <button class="button secondary" data-status="available">Available</button>
          <button class="button secondary" data-status="low">Low stock</button>
          <button class="button secondary" data-status="out">Out of stock</button>
        </div>
        <button class="button success" id="submitReport">Submit live report</button>
        <div class="notice" id="reportMessage">Choose a status and submit a field report.</div>
      </div>
    </section>
  `;

  const fuelSelect = document.getElementById('fuelType');
  fuelSelect.innerHTML = station.fuelTypes.map((fuel) => `<option value="${fuel}">${fuel}</option>`).join('');

  let selectedStatus = 'available';
  document.querySelectorAll('[data-status]').forEach((button) => {
    if (button.dataset.status === selectedStatus) button.classList.add('primary');
    button.addEventListener('click', () => {
      selectedStatus = button.dataset.status;
      document.querySelectorAll('[data-status]').forEach((entry) => {
        entry.classList.remove('primary');
        entry.classList.add('secondary');
      });
      button.classList.add('primary');
      button.classList.remove('secondary');
    });
  });

  document.getElementById('submitReport').addEventListener('click', async () => {
    const gps = await getGps();
    const reportResponse = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'user-1',
        stationId,
        fuelType: fuelSelect.value,
        status: selectedStatus,
        reputationScore: 4,
        gps
      })
    });
    const reportPayload = await reportResponse.json();
    document.getElementById('reportMessage').textContent = reportResponse.ok
      ? 'Report submitted. Refresh the page to see recalculated confidence.'
      : reportPayload.error;
  });

  document.getElementById('notifyButton').addEventListener('click', async () => {
    const notifyResponse = await fetch('/api/notifications/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'user-1', stationId, fuelType: station.fuelTypes[0] })
    });
    const notifyPayload = await notifyResponse.json();
    document.getElementById('reportMessage').textContent = notifyResponse.ok ? notifyPayload.message : notifyPayload.error;
  });
}

init();
