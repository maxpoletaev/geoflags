const CDN_HEADER_NAMES = {
  "cf-ray": "Cloudflare",
  "cf-cache-status": "Cloudflare",
  "x-amz-cf-id": "CloudFront",
  "x-amz-cf-pop": "CloudFront",
  "x-fastly-request-id": "Fastly",
  "fastly-debug-digest": "Fastly",
  "fastly-restarts": "Fastly",
  "akamai-grn": "Akamai",
  "akamai-cache-status": "Akamai",
  "x-akamai-transformed": "Akamai",
  "x-akamai-request-id": "Akamai",
  "x-akamai-session-info": "Akamai",
  "x-vercel-id": "Vercel",
  "x-vercel-cache": "Vercel",
  "x-nf-request-id": "Netlify",
  "cdn-pullzone": "Bunny",
  "cdn-uid": "Bunny",
  "cdn-requestid": "Bunny",
  "x-azure-ref": "Azure",
  "x-msedge-ref": "Azure",
  "x-fd-healthprobe": "Azure",
  "x-iinfo": "Imperva",
  "x-sucuri-id": "Sucuri",
  "x-sucuri-cache": "Sucuri",
  "x-qc-pop": "QUIC.cloud",
  "x-qc-cache": "QUIC.cloud",
  "ali-swift-global-savetime": "Alibaba",
  "x-swift-cachetime": "Alibaba",
  "eagleid": "Alibaba",
};

function detectCDNFromValue(name, val) {
  if (name === "server") {
    if (val.includes("cloudflare")) return "Cloudflare";
    if (val.includes("akamaighost") || val.includes("akamainetstorage")) return "Akamai";
    if (val === "vercel") return "Vercel";
    if (val === "netlify") return "Netlify";
    if (val.startsWith("bunnycdn")) return "Bunny";
    if (val.startsWith("sucuri")) return "Sucuri";
    if (val === "keycdn-engine") return "KeyCDN";
    if (val.startsWith("cdn77")) return "CDN77";
    if (val.includes("stackpath")) return "StackPath";
    if (/^ec(?:acc|d|df|s)\b/.test(val)) return "Edgio";
  } else if (name === "via") {
    if (val.includes("cloudfront")) return "CloudFront";
    if (val.includes("1.1 google")) return "Google";
  } else if (name === "x-served-by") {
    if (/(?:^|,\s*)cache-/.test(val)) return "Fastly";
  } else if (name === "x-cdn") {
    if (val.includes("imperva") || val.includes("incapsula")) return "Imperva";
  }
  return null;
}

function detectCDN(responseHeaders) {
  if (!responseHeaders || responseHeaders.length === 0) return null;

  let fallback = null;
  for (const h of responseHeaders) {
    if (!h.name) continue;
    const name = h.name.toLowerCase();
    const direct = CDN_HEADER_NAMES[name];
    if (direct) return direct;

    if (!fallback && h.value) {
      fallback = detectCDNFromValue(name, h.value.toLowerCase().trim());
    }
  }
  return fallback;
}
