import { NextResponse } from "next/server";
import { parseSearchTerms } from "@/lib/card-utils";

const POKEMON_TCG_API_URL = "https://api.pokemontcg.io/v2/cards";
const UPSTREAM_TIMEOUT_MS = 20000;
const UPSTREAM_RETRY_DELAY_MS = 350;
const UPSTREAM_RETRY_COUNT = 2;
const DEFAULT_PAGE_SIZE = 40;

const CARD_SELECT =
  "id,name,supertype,subtypes,set,images,types,number,hp,attacks,abilities,nationalPokedexNumbers";

type UpstreamCard = Record<string, unknown> & { id: string };

function escapePokemonTcgQueryValue(value: string) {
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
      next: { revalidate: 60 * 10 },
    });
  } finally {
    clearTimeout(timeout);
  }
}

function buildNameQuery(name: string) {
  const v = escapePokemonTcgQueryValue(name);
  if (!v) return "";

  const needsQuotes = /[\s:(){}\[\]^~*?\\/+-]/.test(v);
  return needsQuotes ? `name:"${v}*"` : `name:${v}*`;
}

function buildCardsUrl(term: string, page: number) {
  const q = buildNameQuery(term);
  if (!q) return null;

  const url = new URL(POKEMON_TCG_API_URL);
  url.searchParams.set("q", q);
  url.searchParams.set("pageSize", DEFAULT_PAGE_SIZE.toString());
  url.searchParams.set("page", page.toString());
  url.searchParams.set("select", CARD_SELECT);
  return url;
}

async function fetchTermCards(
  term: string,
  page: number,
  headers: Record<string, string>,
) {
  const url = buildCardsUrl(term, page);
  if (!url) {
    return { data: [] as UpstreamCard[], totalCount: 0, error: "Invalid search term" };
  }

  let lastError: unknown = null;

  for (let attempt = 0; attempt <= UPSTREAM_RETRY_COUNT; attempt++) {
    try {
      const response = await fetchUpstreamWithTimeout(url.toString(), headers);
      if (response.ok) {
        const json = await response.json();
        return {
          data: (json.data ?? []) as UpstreamCard[],
          totalCount: json.totalCount ?? 0,
        };
      }

      if (response.status >= 400 && response.status < 500) {
        const text = await response.text();
        return {
          data: [] as UpstreamCard[],
          totalCount: 0,
          error: `Upstream error for "${term}": ${response.status} ${text}`,
        };
      }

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
    return {
      data: [] as UpstreamCard[],
      totalCount: 0,
      error: `Timed out searching for "${term}"`,
    };
  }

  return {
    data: [] as UpstreamCard[],
    totalCount: 0,
    error: `Failed to search for "${term}"`,
  };
}

function mergeTermResults(
  results: { data: UpstreamCard[]; totalCount: number }[],
) {
  const seen = new Set<string>();
  const merged: UpstreamCard[] = [];
  let totalCount = 0;

  for (const result of results) {
    totalCount += result.totalCount;
    for (const card of result.data) {
      if (seen.has(card.id)) continue;
      seen.add(card.id);
      merged.push(card);
    }
  }

  return { data: merged, totalCount };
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

  const terms = parseSearchTerms(query);
  if (terms.length === 0) {
    return NextResponse.json(
      { data: [], error: "Missing search query" },
      { status: 400 },
    );
  }

  const headers: Record<string, string> = {};
  const apiKey = process.env.POKEMONTCG_API_KEY;
  if (apiKey) {
    headers["X-Api-Key"] = apiKey;
  }

  try {
    const results = await Promise.all(
      terms.map((term) => fetchTermCards(term, pageToRequest, headers)),
    );

    const hardErrors = results
      .map((result) => result.error)
      .filter((message): message is string => Boolean(message));

    const { data, totalCount } = mergeTermResults(results);

    if (data.length === 0 && hardErrors.length > 0) {
      return NextResponse.json(
        { data: [], error: hardErrors[0] },
        { status: 502 },
      );
    }

    return NextResponse.json({
      data,
      totalCount,
      page: pageToRequest,
      pageSize: DEFAULT_PAGE_SIZE,
      searchTerms: terms,
      warnings: hardErrors.length > 0 ? hardErrors : undefined,
    });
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
