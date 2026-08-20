#!/usr/bin/env node
/**
 * Harvest official Crystal Bridges artwork images + page metadata.
 * Source of truth: crystalbridges.org and collection.crystalbridges.org only.
 */

import { mkdir, writeFile } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "public", "artworks");
const META_PATH = join(ROOT, "scripts", "harvest-metadata.json");
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const WORKS = [
  {
    id: "bentwood-sphere",
    titleHint: "Bentwood Sphere",
    url: "https://crystalbridges.org/collections/artists/leon-niehues?fromCollection=recent-acquisitions&fromArtwork=2025-4",
    fallbackUrls: [
      "https://crystalbridges.org/collections/artists/leon-nieuhes?fromCollection=recent-acquisitions&fromArtwork=2025-4",
      "https://crystalbridges.org/artworks/2025-4",
    ],
  },
  {
    id: "florida-mexicana",
    titleHint: "Florida Mexicana",
    url: "https://crystalbridges.org/collections/artists/alfredo-ramos-martinez?fromCollection=spring&fromArtwork=2015-19",
    fallbackUrls: ["https://crystalbridges.org/artworks/2015-19"],
  },
  {
    id: "baptism",
    titleHint: "Baptism",
    url: "https://crystalbridges.org/collections/artists/clementine-hunter?fromCollection=art-by-black-artists-made-before-1960&fromArtwork=2018-31",
    fallbackUrls: ["https://crystalbridges.org/artworks/2018-31"],
  },
  {
    id: "george-washington",
    titleHint: "George Washington",
    url: "https://crystalbridges.org/artworks/2005-27",
  },
  {
    id: "kindred-spirits",
    titleHint: "Kindred Spirits",
    url: "https://crystalbridges.org/artworks/2010-106",
  },
  {
    id: "the-cathedral",
    titleHint: "The Cathedral",
    url: "https://crystalbridges.org/artworks/2007-115",
  },
  {
    id: "spring-homer",
    titleHint: "Spring",
    url: "https://crystalbridges.org/artworks/2010-85",
  },
  {
    id: "rosie-the-riveter",
    titleHint: "Rosie the Riveter",
    url: "https://crystalbridges.org/artworks/2007-178",
  },
  {
    id: "jimson-weed",
    titleHint: "Jimson Weed",
    url: "https://crystalbridges.org/artworks/2014-35",
  },
  {
    id: "ambulance-call",
    titleHint: "Ambulance Call",
    url: "https://crystalbridges.org/artworks/a2006-029",
  },
  {
    id: "oh-mary-dont-you-weep",
    titleHint: "Oh, Mary, Don't You Weep",
    url: "https://crystalbridges.org/artworks/2015-22",
  },
  {
    id: "coca-cola-3",
    titleHint: "Coca-Cola",
    url: "https://crystalbridges.org/artworks/2013-41",
  },
  {
    id: "number-30",
    titleHint: "Number 30",
    url: "https://crystalbridges.org/collections/artists/jackson-pollock",
    fallbackUrls: [
      "https://crystalbridges.org/artworks/2010-87",
      "https://collection.crystalbridges.org/objects?query=Number+30+Pollock",
    ],
  },
  {
    id: "sun-in-an-empty-room",
    titleHint: "Sun in an Empty Room",
    url: "https://crystalbridges.org/artworks/a2023-001",
  },
  {
    id: "mischief",
    titleHint: "Mischief",
    url: "https://crystalbridges.org/artworks/2013-6",
  },
  {
    id: "what-we-want",
    titleHint: "What We Want, What We Need",
    url: "https://crystalbridges.org/artworks/2015-13",
  },
  {
    id: "silver-upper-white-river",
    titleHint: "Silver Upper White River",
    url: "https://crystalbridges.org/artworks/2015-14",
  },
  {
    id: "soundsuit",
    titleHint: "Soundsuit",
    url: "https://crystalbridges.org/artworks/2010-60",
  },
  {
    id: "untitled-la",
    titleHint: "Untitled",
    url: "https://crystalbridges.org/artworks/2015-29",
  },
  {
    id: "we-the-people",
    titleHint: "We the People",
    url: "https://collection.crystalbridges.org/objects/6619/we-the-people-black-version",
    fallbackUrls: [
      "https://crystalbridges.org/artworks/2017-21",
      "https://crystalbridges.org/collections/artists/nari-ward",
    ],
  },
  {
    id: "untitled-america",
    titleHint: "Untitled (America)",
    url: "https://crystalbridges.org/artworks/2021-17",
  },
  {
    id: "florentine-nobleman",
    titleHint: "Portrait of a Florentine Nobleman",
    url: "https://crystalbridges.org/artworks/2019-14",
  },
  {
    id: "infinity-mirrored-room",
    titleHint: "Infinity Mirrored Room",
    url: "https://crystalbridges.org/artworks/2019-2",
  },
];

function decodeHtml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&#x27;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&nbsp;", " ");
}

function stripTags(html) {
  return decodeHtml(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": UA,
      Accept: "text/html,application/xhtml+xml",
    },
    redirect: "follow",
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return { html: await res.text(), finalUrl: res.url };
}

function extractDamUrls(html) {
  const urls = new Set();
  const re = /https:\/\/dam\.aweoffice\.org\/AssetLink\/[a-zA-Z0-9]+\.jpg/g;
  for (const match of html.matchAll(re)) urls.add(match[0]);
  return [...urls];
}

function extractOgImage(html) {
  const match =
    html.match(/property="og:image"\s+content="([^"]+)"/) ||
    html.match(/content="([^"]+)"\s+property="og:image"/);
  return match?.[1] ? decodeHtml(match[1]) : null;
}

function extractCollectionImages(html, titleHint) {
  const items = [];
  const cardRe =
    /<img[^>]+alt="([^"]*)"[^>]+src="(https:\/\/dam\.aweoffice\.org\/AssetLink\/[^"]+\.jpg)"[^>]*>/gi;
  for (const match of html.matchAll(cardRe)) {
    items.push({ alt: decodeHtml(match[1]), src: match[2] });
  }
  if (!items.length) return null;
  const hint = titleHint.toLowerCase();
  const exact = items.find((item) => item.alt.toLowerCase().includes(hint));
  return exact ?? items[0];
}

function extractField(html, label) {
  const re = new RegExp(
    `${label}</span><span class="type-body text-inherit[^"]*">([\\s\\S]*?)</span>`,
    "i",
  );
  const match = html.match(re);
  if (!match) return null;
  return stripTags(match[1]);
}

function extractArtistBlock(html) {
  const match = html.match(
    /href="\/collections\/artists\/[^"]+">([^<]+)<\/a><span class="text-default-muted">,\s*<!-- -->\s*([^<]+)<\/span>/,
  );
  if (!match) {
    const artistOnly = html.match(
      /href="\/collections\/artists\/[^"]+">([^<]+)<\/a>/,
    );
    return {
      artist: artistOnly ? stripTags(artistOnly[1]) : null,
      artistDates: extractField(html, "Artist")?.replace(/^[^,]+,\s*/, "") ?? "Unavailable",
    };
  }
  return { artist: stripTags(match[1]), artistDates: stripTags(match[2]) };
}

function extractTitle(html) {
  const h2 = html.match(/<h2 class="type-h3[^"]*">([^<]+)<\/h2>/);
  if (h2) return stripTags(h2[1]);
  const title = html.match(/<title>([^|<]+)/);
  return title ? stripTags(title[1]) : "Unavailable";
}

function extractDescription(html) {
  const paras = [...html.matchAll(/<p class="type-body text-inherit ">([\s\S]*?)<\/p>/g)]
    .map((m) => stripTags(m[1]))
    .filter((text) => text && !text.startsWith("This artwork"));
  const unique = [...new Set(paras)];
  return unique.join("\n\n") || "Unavailable";
}

function extractPhotoCredit(html) {
  const match = html.match(
    /<p class="mt-3 text-center type-body-fine text-default-muted">([^<]+)<\/p>/,
  );
  return match ? stripTags(match[1]) : "Unavailable";
}

function extractOnView(html) {
  const field = extractField(html, "On View");
  if (!field) return "unavailable";
  const lower = field.toLowerCase();
  if (lower === "yes" || lower === "true") return true;
  if (lower === "no" || lower === "false") return false;
  return "unavailable";
}

function extractRscItem(html) {
  const marker = '"item":{';
  const start = html.indexOf(marker);
  if (start < 0) return null;
  const jsonStart = start + '"item":'.length;
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = jsonStart; i < html.length; i++) {
    const ch = html[i];
    if (inString) {
      if (escape) escape = false;
      else if (ch === "\\") escape = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        try {
          const raw = html.slice(jsonStart, i + 1);
          const cleaned = raw
            .replace(/\\n/g, "\\n")
            .replace(/\u0026/g, "&");
          return JSON.parse(cleaned);
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

function extractCollectionObject(html) {
  const title =
    html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ??
    html.match(/<title>([^|<]+)/)?.[1];
  const img =
    html.match(/https:\/\/[^"']+\.(?:jpg|jpeg|png)/i)?.[0] ??
    extractOgImage(html);
  return {
    title: title ? stripTags(title) : null,
    image: img,
    htmlSnippet: stripTags(html.slice(0, 4000)),
  };
}

function parsePage(html, work, usedUrl) {
  const rsc = extractRscItem(html);
  const artistBlock = extractArtistBlock(html);
  const damUrls = extractDamUrls(html);
  const titleMatch = extractCollectionImages(html, work.titleHint);
  const imageUrl =
    rsc?.heroImage ||
    titleMatch?.src ||
    damUrls[0] ||
    extractOgImage(html);

  const descriptionFromRsc = Array.isArray(rsc?.description)
    ? rsc.description.filter(Boolean).join("\n\n")
    : rsc?.labelText || rsc?.description;

  return {
    id: work.id,
    sourceUrl: usedUrl,
    title: rsc?.title || extractTitle(html),
    artist: rsc?.artist || artistBlock.artist || "Unavailable",
    artistDates: rsc?.artistLifeDates || artistBlock.artistDates || "Unavailable",
    date: rsc?.year || extractField(html, "Date") || "Unavailable",
    medium: rsc?.medium || extractField(html, "Medium") || "Unavailable",
    dimensions: rsc?.dimensions || extractField(html, "Dimensions") || "Unavailable",
    classification:
      rsc?.classification || extractField(html, "Classification") || "Unavailable",
    period: rsc?.period || extractField(html, "Period") || "Unavailable",
    creditLine: rsc?.creditLine || extractField(html, "Credit Line") || "Unavailable",
    photoCredit: rsc?.photographyCredit || extractPhotoCredit(html),
    signed: rsc?.signed || extractField(html, "Signed") || undefined,
    onView:
      typeof rsc?.onView === "boolean" ? rsc.onView : extractOnView(html),
    description: descriptionFromRsc || extractDescription(html),
    imageUrl,
    damUrls,
    accessionNumber: rsc?.accessionNumber || "Unavailable",
  };
}

async function downloadJpeg(url, dest) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": UA,
      Accept: "image/jpeg,image/*,*/*",
      Referer: "https://crystalbridges.org/",
    },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`Image HTTP ${res.status} for ${url}`);
  const type = res.headers.get("content-type") || "";
  await pipeline(Readable.fromWeb(res.body), createWriteStream(dest));
  const { statSync } = await import("node:fs");
  const size = statSync(dest).size;
  if (size < 10_000) {
    throw new Error(`Downloaded file too small (${size} bytes)`);
  }
  return { size, type };
}

async function harvestOne(work) {
  const urls = [work.url, ...(work.fallbackUrls ?? [])];
  let lastError = null;
  for (const url of urls) {
    try {
      const { html, finalUrl } = await fetchText(url);
      let parsed;
      if (finalUrl.includes("collection.crystalbridges.org")) {
        const obj = extractCollectionObject(html);
        parsed = {
          id: work.id,
          sourceUrl: finalUrl,
          title: obj.title || work.titleHint,
          artist: "Unavailable",
          artistDates: "Unavailable",
          date: "Unavailable",
          medium: "Unavailable",
          dimensions: "Unavailable",
          classification: "Unavailable",
          period: "Unavailable",
          creditLine: "Unavailable",
          photoCredit: "Unavailable",
          onView: "unavailable",
          description: obj.htmlSnippet || "Unavailable",
          imageUrl: obj.image,
          damUrls: extractDamUrls(html),
          accessionNumber: "Unavailable",
        };
      } else {
        parsed = parsePage(html, work, finalUrl);
      }

      if (!parsed.imageUrl) {
        lastError = "no official image URL found";
        continue;
      }

      const dest = join(OUT_DIR, `${work.id}.jpg`);
      const file = await downloadJpeg(parsed.imageUrl, dest);
      return {
        status: "ok",
        ...parsed,
        downloadedBytes: file.size,
        dest: `/artworks/${work.id}.jpg`,
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }
  return { status: "skipped", id: work.id, reason: lastError || "unknown" };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const results = [];
  for (const work of WORKS) {
    process.stdout.write(`Harvesting ${work.id}...\n`);
    const result = await harvestOne(work);
    results.push(result);
    if (result.status === "ok") {
      process.stdout.write(
        `  OK ${result.title} (${result.downloadedBytes} bytes) <- ${result.imageUrl}\n`,
      );
    } else {
      process.stdout.write(`  SKIP ${work.id}: ${result.reason}\n`);
    }
  }

  const ok = results.filter((r) => r.status === "ok");
  const skipped = results.filter((r) => r.status === "skipped");
  await writeFile(META_PATH, JSON.stringify({ ok, skipped }, null, 2));

  console.log("\n=== HARVEST SUMMARY ===");
  console.log(`Successful (${ok.length}): ${ok.map((r) => r.id).join(", ")}`);
  console.log(
    `Skipped (${skipped.length}): ${skipped.map((r) => `${r.id} (${r.reason})`).join("; ") || "none"}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
