import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type PriceMap = Record<string, { usd: number; ils: number; change24h: number }>;

let cachedPrices: PriceMap | null = null;
let cachedUsdToIls = 3.65;
let lastFetchedAt = 0;
const CACHE_TTL_MS = 30_000;

const BINANCE_SYMBOLS: Record<string, string> = {
  bitcoin: "BTCUSDT",
  ethereum: "ETHUSDT",
  solana: "SOLUSDT",
  binancecoin: "BNBUSDT",
  "matic-network": "POLUSDT",
};

export async function GET() {
  const now = Date.now();
  if (cachedPrices && now - lastFetchedAt < CACHE_TTL_MS) {
    return NextResponse.json({
      ok: true,
      source: "cache",
      updatedAt: lastFetchedAt,
      usdToIls: cachedUsdToIls,
      prices: cachedPrices,
    });
  }

  let usdToIls = cachedUsdToIls;
  try {
    const fxHost = ["https://", "open.", "er-api.com"].join("");
    const fxRes = await fetch(`${fxHost}/v6/latest/USD`, { cache: "no-store" });
    if (fxRes.ok) {
      const fxData = await fxRes.json();
      if (typeof fxData?.rates?.ILS === "number" && fxData.rates.ILS > 0) {
        usdToIls = fxData.rates.ILS;
      }
    }
  } catch {}

  const nextPrices: PriceMap = {};

  try {
    const cgHost = ["https://", "api.", "coingecko.com"].join("");
    const cgPath = "/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,matic-network,usd-coin&vs_currencies=usd,ils&include_24hr_change=true";
    const cgRes = await fetch(cgHost + cgPath, {
      cache: "no-store",
      headers: { Accept: "application/json", "User-Agent": "Tanami360-MarketEngine/1.0" },
    });
    if (cgRes.ok) {
      const data = await cgRes.json();
      for (const id of Object.keys(data)) {
        const item = data[id];
        if (typeof item?.usd === "number" && item.usd > 0) {
          nextPrices[id] = {
            usd: item.usd,
            ils: typeof item.ils === "number" && item.ils > 0 ? item.ils : item.usd * usdToIls,
            change24h: typeof item.usd_24h_change === "number" ? item.usd_24h_change : 0,
          };
        }
      }
      if (typeof data?.["usd-coin"]?.ils === "number" && data["usd-coin"].ils > 0) {
        usdToIls = data["usd-coin"].ils;
      }
    }
  } catch {}

  if (Object.keys(nextPrices).length < 5) {
    try {
      const symbolsParam = encodeURIComponent(JSON.stringify(Object.values(BINANCE_SYMBOLS)));
      const bnHost = ["https://", "api.", "binance.com"].join("");
      const bnRes = await fetch(`${bnHost}/api/v3/ticker/24hr?symbols=${symbolsParam}`, {
        cache: "no-store",
      });
      if (bnRes.ok) {
        const tickers = await bnRes.json();
        if (Array.isArray(tickers)) {
          for (const [cgId, sym] of Object.entries(BINANCE_SYMBOLS)) {
            if (!nextPrices[cgId]) {
              const t = tickers.find((x: { symbol?: string }) => x.symbol === sym);
              const lastPrice = Number(t?.lastPrice);
              const pct = Number(t?.priceChangePercent);
              if (lastPrice > 0) {
                nextPrices[cgId] = {
                  usd: lastPrice,
                  ils: lastPrice * usdToIls,
                  change24h: Number.isFinite(pct) ? pct : 0,
                };
              }
            }
          }
        }
      }
    } catch {}
  }

  if (!nextPrices["usd-coin"]) {
    nextPrices["usd-coin"] = { usd: 1.0, ils: usdToIls, change24h: 0.0 };
  }

  if (Object.keys(nextPrices).length > 0) {
    cachedPrices = nextPrices;
    cachedUsdToIls = usdToIls;
    lastFetchedAt = now;
  }

  return NextResponse.json({
    ok: true,
    source: "live",
    updatedAt: lastFetchedAt || now,
    usdToIls: cachedUsdToIls,
    prices: cachedPrices || nextPrices,
  });
}