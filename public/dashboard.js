function optionButton(fuelType, status, activeStatus) {
  return `<button class="button ${status === activeStatus ? 'primary' : 'secondary'}" data-fuel="${fuelType}" data-status="${status}">${status.replace('_', ' ')}</button>`;
}

async function init() {
  const response = await fetch('/api/stations?sort=distance');
  const payload = await response.json();
  const app = document.getElementById('dashboardApp');

  app.innerHTML = `
    <select class="select" id="stationSelect">
      ${payload.stations.map((station) => `<option value="${station.id}">${station.name}</option>`).join('')}
    </select>
    <div id="ownerStatusBlocks"></div>
    <button class="button success" id="saveOwnerUpdate">Push live owner update</button>
    <div class="notice" id="ownerMessage">Owner updates override normal report weighting.</div>
  `;

  const stationSelect = document.getElementById('stationSelect');
  const blocks = document.getElementById('ownerStatusBlocks');
  const ownerState = {};

  function renderStation() {
    const station = payload.stations.find((entry) => entry.id === stationSelect.value) || payload.stations[0];
    station.currentStatus.forEach((fuel) => {
      ownerState[fuel.fuelType] = ownerState[fuel.fuelType] || fuel.status;
    });

    blocks.innerHTML = station.currentStatus.map((fuel) => `
      <div class="status-box" style="margin-bottom:12px;">
        <div class="row-between"><strong>${fuel.fuelType}</strong><span class="tiny">Priority update</span></div>
        <div class="filter-row" style="margin-top:12px;">
          ${['available', 'low', 'out', 'predicted_low'].map((status) => optionButton(fuel.fuelType, status, ownerState[fuel.fuelType])).join('')}
        </div>
      </div>
    `).join('');

    blocks.querySelectorAll('[data-fuel]').forEach((button) => {
      button.addEventListener('click', () => {
        ownerState[button.dataset.fuel] = button.dataset.status;
        renderStation();
      });
    });
  }

  renderStation();
  stationSelect.addEventListener('change', renderStation);

  document.getElementById('saveOwnerUpdate').addEventListener('click', async () => {
    const station = payload.stations.find((entry) => entry.id === stationSelect.value) || payload.stations[0];
    const updateResponse = await fetch('/api/owner/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stationId: station.id,
        updates: station.currentStatus.map((fuel) => ({ fuelType: fuel.fuelType, status: ownerState[fuel.fuelType] || fuel.status }))
      })
    });
    const updatePayload = await updateResponse.json();
    document.getElementById('ownerMessage').textContent = updateResponse.ok ? updatePayload.message : updatePayload.error;
  });
}

init();
