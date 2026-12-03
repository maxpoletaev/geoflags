function getDbIpUrls() {
  const now = new Date();
  const ym = (d) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  const prev = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  return [
    `https://download.db-ip.com/free/dbip-country-lite-${ym(now)}.mmdb.gz`,
    `https://download.db-ip.com/free/dbip-country-lite-${ym(prev)}.mmdb.gz`,
  ];
}

const DB_PROVIDERS = [
  {
    id: "iplocate",
    name: "IPLocate",
    homepage: "https://iplocate.io",
    url: "https://media.githubusercontent.com/media/iplocate/ip-address-databases/main/ip-to-country/ip-to-country.mmdb",
  },
  {
    id: "dbip",
    name: "DB-IP Lite",
    homepage: "https://db-ip.com",
    getUrls: getDbIpUrls,
  },
  {
    id: "ip66",
    name: "IP66",
    homepage: "https://ip66.dev",
    url: "https://downloads.ip66.dev/db/ip66.mmdb",
  },
  {
    id: "custom",
    name: "Custom",
    homepage: null,
    url: "",
  },
];

const REFRESH_INTERVALS = [
  { id: "off", label: "Off", ms: 0 },
  { id: "daily", label: "Daily", ms: 24 * 60 * 60 * 1000 },
  { id: "weekly", label: "Weekly", ms: 7 * 24 * 60 * 60 * 1000 },
  { id: "monthly", label: "Monthly", ms: 30 * 24 * 60 * 60 * 1000 },
];

const DEFAULT_SETTINGS = {
  provider: "iplocate",
  url: "",
  refreshInterval: "off",
};

function getProviderById(id) {
  return DB_PROVIDERS.find((p) => p.id === id) || null;
}

function getRefreshIntervalById(id) {
  return REFRESH_INTERVALS.find((r) => r.id === id) || null;
}

function resolveProviderUrls(settings) {
  const provider = getProviderById(settings.provider);
  if (!provider || provider.id === "custom") {
    const url = (settings.url || "").trim();
    return url ? [url] : [];
  }
  if (typeof provider.getUrls === "function") {
    return provider.getUrls();
  }
  return provider.url ? [provider.url] : [];
}

async function getSettings() {
  const { settings } = await browser.storage.local.get("settings");
  if (!settings) return { ...DEFAULT_SETTINGS };

  // Migrate legacy settings that only stored a URL without a provider id.
  if (!settings.provider) {
    const matched = settings.url
      ? DB_PROVIDERS.find((p) => p.url && p.url === settings.url)
      : null;
    if (matched) {
      return { ...DEFAULT_SETTINGS, ...settings, provider: matched.id };
    }
    if (settings.url) {
      return { ...DEFAULT_SETTINGS, ...settings, provider: "custom" };
    }
  }

  return { ...DEFAULT_SETTINGS, ...settings };
}

async function saveSettings(patch) {
  const merged = { ...(await getSettings()), ...patch };
  await browser.storage.local.set({ settings: merged });
  return merged;
}
