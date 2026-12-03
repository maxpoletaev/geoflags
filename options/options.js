const providerEl = document.getElementById("provider");
const customUrlField = document.getElementById("custom-url-field");
const urlEl = document.getElementById("url");
const refreshEl = document.getElementById("refresh-interval");
const fetchBtn = document.getElementById("fetch-btn");
const fetchResult = document.getElementById("fetch-result");
const dbStatus = document.getElementById("db-status");
const dbMissing = document.getElementById("db-missing");
const dbLastUpdated = document.getElementById("db-last-updated");
const dbRecordCount = document.getElementById("db-record-count");
const dbSize = document.getElementById("db-size");
const testIp = document.getElementById("test-ip");
const lookupBtn = document.getElementById("lookup-btn");
const lookupResult = document.getElementById("lookup-result");

function populateProviders() {
  providerEl.innerHTML = "";
  for (const p of DB_PROVIDERS) {
    const opt = document.createElement("option");
    opt.value = p.id;
    const host = p.homepage ? new URL(p.homepage).hostname : null;
    opt.textContent = host ? `${p.name} (${host})` : p.name;
    providerEl.appendChild(opt);
  }
}

function populateRefreshIntervals() {
  refreshEl.innerHTML = "";
  for (const r of REFRESH_INTERVALS) {
    const opt = document.createElement("option");
    opt.value = r.id;
    opt.textContent = r.label;
    refreshEl.appendChild(opt);
  }
}

function updateProviderUI() {
  const isCustom = providerEl.value === "custom";
  customUrlField.classList.toggle("hidden", !isCustom);
}

async function loadSettings() {
  populateProviders();
  populateRefreshIntervals();
  const s = await getSettings();
  providerEl.value = getProviderById(s.provider) ? s.provider : DEFAULT_SETTINGS.provider;
  urlEl.value = s.url || "";
  refreshEl.value = getRefreshIntervalById(s.refreshInterval)
    ? s.refreshInterval
    : DEFAULT_SETTINGS.refreshInterval;
  updateProviderUI();
}

providerEl.addEventListener("change", updateProviderUI);

refreshEl.addEventListener("change", async () => {
  await saveSettings({ refreshInterval: refreshEl.value });
  await browser.runtime.sendMessage({ type: "UPDATE_REFRESH_SCHEDULE" });
  await loadDBStatus();
});

async function loadDBStatus() {
  const resp = await browser.runtime.sendMessage({ type: "GET_DB_STATUS" });
  if (resp.dbReady) {
    dbStatus.classList.remove("hidden");
    dbMissing.classList.add("hidden");
    dbLastUpdated.textContent = resp.dbLastFetch
      ? new Date(resp.dbLastFetch).toLocaleString()
      : "unknown";
    dbRecordCount.textContent = resp.nodeCount
      ? resp.nodeCount.toLocaleString()
      : "-";
    dbSize.textContent = resp.dbSize
      ? (resp.dbSize / 1024 / 1024).toFixed(1) + " MB"
      : "-";
  } else {
    dbStatus.classList.add("hidden");
    dbMissing.classList.remove("hidden");
  }
}

fetchBtn.addEventListener("click", async () => {
  const settings = { provider: providerEl.value };
  if (providerEl.value === "custom") {
    settings.url = urlEl.value.trim();
  }

  fetchBtn.disabled = true;
  fetchBtn.textContent = "Updating…";
  fetchResult.className = "hidden";

  const result = await browser.runtime.sendMessage({ type: "FETCH_DB", settings });

  fetchBtn.disabled = false;
  fetchBtn.textContent = "Update";
  fetchResult.classList.remove("hidden");

  if (result.ok) {
    fetchResult.className = "msg ok";
    fetchResult.textContent = `Done. ${result.nodeCount.toLocaleString()} records loaded.`;
    await loadDBStatus();
  } else {
    fetchResult.className = "msg error";
    fetchResult.textContent = `Error: ${result.error}`;
  }
});

lookupBtn.addEventListener("click", async () => {
  const ip = testIp.value.trim();
  if (!ip) return;

  lookupBtn.disabled = true;
  lookupResult.className = "hidden";

  const resp = await browser.runtime.sendMessage({ type: "LOOKUP_IP", ip });

  lookupBtn.disabled = false;

  if (resp && resp.error) {
    lookupResult.className = "msg error";
    lookupResult.textContent = `Error: ${resp.error}`;
  } else if (!resp?.result) {
    lookupResult.className = "msg warn";
    lookupResult.textContent = "Not found";
  } else {
    lookupResult.className = "msg ok";
    lookupResult.textContent = JSON.stringify(resp.result, null, 2);
  }

  lookupResult.classList.remove("hidden");
});

testIp.addEventListener("keydown", (e) => {
  if (e.key === "Enter") lookupBtn.click();
});

loadSettings();
loadDBStatus();
