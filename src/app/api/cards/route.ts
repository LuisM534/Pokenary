import { NextResponse } from "next/server";

const POKEMON_TCG_API_URL = "https://api.pokemontcg.io/v2/cards";
const UPSTREAM_TIMEOUT_MS = 20000;
const UPSTREAM_RETRY_DELAY_MS = 350;
const UPSTREAM_RETRY_COUNT = 2;
const DEFAULT_PAGE_SIZE = 40;

function escapePokemonTcgQueryValue(value: string) {
  // PokémonTCG uses a lucene-like query syntax. Escape characters that can break parsing.
  // We intentionally keep this minimal to avoid over-escaping.
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').trim();
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchUpstreamWithTimeout(url: string, headers: Record<string, string>) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await fetch(url, {
      headers,
      signal: controller.signal,
      next: { revalidate: 60 * 10 }, // cache successful responses for 10 min
    });
  } finally {
    clearTimeout(timeout);
  }
}

function buildNameQuery(name: string) {
  const v = escapePokemonTcgQueryValue(name);
  if (!v) return "";

  // Wildcards must be inside quotes (e.g. name:"Mr*"), not outside (name:"Mr"* is invalid).
  // If the value has whitespace or punctuation that benefits from quoting, quote it.
  const needsQuotes = /[\s:(){}\[\]^~*?\\/+-]/.test(v);
  return needsQuotes ? `name:"${v}*"` : `name:${v}*`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const pageParam = searchParams.get("page");
  const page = pageParam ? Number.parseInt(pageParam, 10) : 1;
  const pageToRequest = Number.isFinite(page) && page > 0 ? page : 1;

  if (!query) {
    return NextResponse.json(
      { data: [], error: "Missing search query" },
      { status: 400 },
    );
  }

  const apiKey = process.env.POKEMONTCG_API_KEY;

  const url = new URL(POKEMON_TCG_API_URL);
  const q = buildNameQuery(query);
  if (!q) {
    return NextResponse.json(
      { data: [], error: "Missing search query" },
      { status: 400 },
    );
  }

  // Finds cards where the name starts with the query, while matching things like
  // "Cynthia's Garchomp" or "Umbreon & Darkrai".
  url.searchParams.set("q", q);
  // Keep payload small for speed in dev + free tier reliability.
  url.searchParams.set("pageSize", DEFAULT_PAGE_SIZE.toString());
  url.searchParams.set("page", pageToRequest.toString());
  url.searchParams.set(
    "select",
    "id,name,supertype,subtypes,set,images,types",
  );

  const headers: Record<string, string> = {};
  if (apiKey) {
    headers["X-Api-Key"] = apiKey;
  }

  try {
    // PokémonTCG can sometimes be slow; retry a couple times on timeouts/5xx.
    let lastError: unknown = null;
    for (let attempt = 0; attempt <= UPSTREAM_RETRY_COUNT; attempt++) {
      try {
        const response = await fetchUpstreamWithTimeout(url.toString(), headers);
        if (response.ok) {
          const json = await response.json();
          return NextResponse.json({
            data: json.data ?? [],
            totalCount: json.totalCount ?? 0,
            page: json.page ?? pageToRequest,
            pageSize: json.pageSize ?? DEFAULT_PAGE_SIZE,
          });
        }

        // Don't retry malformed user queries.
        if (response.status >= 400 && response.status < 500) {
          const text = await response.text();
          return NextResponse.json(
            { data: [], error: `Upstream error: ${response.status} ${text}` },
            { status: response.status },
          );
        }

        // Retry 5xx a couple times; otherwise bubble as 502.
        const text = await response.text();
        lastError = new Error(`Upstream error: ${response.status} ${text}`);
      } catch (e) {
        lastError = e;
        if (!(e instanceof Error && e.name === "AbortError")) {
          break;
        }
      }

      if (attempt < UPSTREAM_RETRY_COUNT) {
        await sleep(UPSTREAM_RETRY_DELAY_MS * (attempt + 1));
      }
    }

    if (lastError instanceof Error && lastError.name === "AbortError") {
      return NextResponse.json(
        { data: [], error: "Upstream timed out. Please try again." },
        { status: 504 },
      );
    }

    return NextResponse.json(
      { data: [], error: "Upstream error. Please try again." },
      { status: 502 },
    );
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        { data: [], error: "Upstream timed out. Please try again." },
        { status: 504 },
      );
    }

    console.error("Error fetching cards", error);
    return NextResponse.json(
      { data: [], error: "Failed to fetch cards" },
      { status: 500 },
    );
  }
}

