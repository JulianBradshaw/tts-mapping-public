import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..");

const sourceMarkdownPath = path.join(repoRoot, "human_space_map.md");
const zOffsetsPath = path.join(repoRoot, "src", "data", "z_offsets.json");
const outputPath = path.join(repoRoot, "src", "data", "systems.generated.json");

const FTL_LY_PER_DAY = 57.1;

const STATUS_OVERRIDES = {
  Sol: "core",
  "Adept Blue": "facility",
  Carthago: "facility",
  "New Athens": "settled",
  Sarnath: "settled",
  Bismarck: "settled",
  Eurydome: "settled",
  Optatum: "core",
  "Nova Terra": "core",
  Samsara: "core",
  "Kepler-37": "deep-frontier",
  "New California": "settled",
  "San Giuseppe": "warfront",
  Atlas: "conquered",
  Yenisei: "warfront",
  "Project Armstrong": "facility",
  "Proj Armstrong": "facility",
  Penglai: "warfront",
  Aurora: "conquered",
  "X-25": "deep-frontier",
  Persepolis: "deep-frontier"
};

const MAJOR_LABEL_SYSTEMS = new Set([
  "Sol",
  "New Athens",
  "Optatum",
  "Nova Terra",
  "Samsara",
  "Kepler-37",
  "Project Armstrong",
  "Proj Armstrong",
  "Penglai",
  "Persepolis",
  "Aurora",
  "Atlas",
  "X-25",
  "Bismarck"
]);

const INCURSION_GEOMETRY = {
  "ganges-incursion": {
    color: "#cc3333",
    points: [
      { x: 118, y: -340, z: -188 },
      { x: 77.5, y: -289.1, z: -139 },
      { x: 62, y: -235, z: -112 },
      { x: 44, y: -164.3, z: -62 },
      { x: 26, y: -96, z: -26 },
      { x: 8, y: -6.5, z: -1.7 }
    ],
    labelPoint: { x: 62, y: -128, z: -52 }
  },
  "euphratic-front": {
    color: "#e44545",
    apexPoint: { x: 0, y: 149, z: 146.5 },
    cone: {
      baseCenterPoint: { x: 0, y: 366.3, z: 115.1 },
      baseRadius: 118,
      radialSegments: 28,
      opacity: 0.12
    },
    points: [
      { x: -110, y: 366.3, z: 115.1 },
      { x: 0, y: 149, z: 146.5 },
      { x: 110, y: 366.3, z: 115.1 }
    ],
    labelPoint: { x: 0, y: 303.1, z: 111.3 }
  },
  "saharan-offensive": {
    color: "#ff9a66",
    points: [
      { x: 14, y: 192, z: -112 },
      { x: 92, y: 255, z: -138 },
      { x: 170, y: 348, z: -172 }
    ],
    labelPoint: { x: 126, y: 255, z: -160 }
  },
  "tigric-attack": {
    color: "#ff8a66",
    points: [
      { x: 139, y: 362, z: -154 },
      { x: 71, y: 268, z: -132 },
      { x: 3, y: 194, z: -109 }
    ],
    labelPoint: { x: 78, y: 276, z: -142 }
  },
  "rhine-probe": {
    color: "#ff7e2d",
    points: [
      { x: 230.0, y: 360.0, z: 120.0 },
      { x: 179.8, y: 283.0, z: 110.4 },
      { x: 151.2, y: 202.2, z: 95.9 },
      { x: 144.3, y: 117.6, z: 76.5 },
      { x: 159, y: 29.1, z: 52.1 }
    ]
  },
  "huanghe-probing": {
    color: "#ff7e2d",
    points: [
      { x: -380, y: 353.1, z: 81.4 },
      { x: -300, y: 319.6, z: 111.1 },
      { x: -185, y: 237.5, z: 162.0 }
    ]
  },
  "yangtze-raids": {
    color: "#996633",
    points: [
      { x: -420, y: 101.3, z: -8.5 },
      { x: -330, y: 59.5, z: -9.7 },
      { x: -226, y: -5.0, z: 39.0 }
    ]
  }
};

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function repairCommonMojibake(value) {
  return value
    .replace(/\u00e2\u20ac\u201d/g, "\u2014")
    .replace(/\u00e2\u2020\u2019/g, "->")
    .replace(/\u00e2\u2020\u201d/g, "\u2194")
    .replace(/\u00e2\u2020\u2018/g, "\u2191")
    .replace(/\u00e2\u2020\u201c/g, "\u2193")
    .replace(/\u00c2\u00b0/g, "\u00b0")
    .replace(/\u00e2\u2030\u02c6/g, "\u2248")
    .replace(/\u00e2\u2030\u00a4/g, "\u2264")
    .replace(/\u00e2\u20ac\u00a0/g, "\u2020")
    .replace(/\u00e2\u0153\u201c/g, "\u2713")
    .replace(/\u00e2\u0153\u201d/g, "\u2713");
}

function cleanText(value) {
  const asString = String(value ?? "");
  return repairCommonMojibake(asString)
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .trim()
    .normalize("NFC");
}

function parseNumberLoose(value) {
  const normalized = cleanText(value).replace(/,/g, "");
  const match = normalized.match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function parseMarkdownTableWithHeader(lines) {
  const tableLines = lines
    .map((line) => line.trim())
    .filter((line) => line.startsWith("|"))
    .filter((line) => !/^\|[\s\-:|]+\|$/.test(line));

  if (tableLines.length < 2) {
    throw new Error("Expected table with header and at least one data row.");
  }

  const rows = tableLines.map((line) =>
    line.split("|").slice(1, -1).map((cell) => cleanText(cell))
  );

  return {
    header: rows[0],
    rows: rows.slice(1)
  };
}

function extractSectionLines(markdown, heading) {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === heading);
  if (start === -1) {
    throw new Error(`Heading not found: ${heading}`);
  }
  const output = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith("## ")) {
      break;
    }
    output.push(line);
  }
  return output;
}

function parseAngleRange(rangeText) {
  const normalized = cleanText(rangeText).replace(/\s+/g, " ");
  const rangeMatch = normalized.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/);

  if (rangeMatch) {
    const start = Number(rangeMatch[1]);
    const end = Number(rangeMatch[2]);
    const normalizedStart = ((start % 360) + 360) % 360;
    const normalizedEnd = ((end % 360) + 360) % 360;
    const width = (normalizedEnd - normalizedStart + 360) % 360;
    const normalizedWidth = width === 0 ? 360 : width;
    const center = (normalizedStart + normalizedWidth / 2) % 360;
    return {
      startDeg: normalizedStart,
      endDeg: normalizedEnd,
      centerDeg: center,
      widthDeg: normalizedWidth
    };
  }

  const matches = [...normalized.matchAll(/\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));

  if (matches.length === 1) {
    const center = ((matches[0] % 360) + 360) % 360;
    return {
      startDeg: (center - 30 + 360) % 360,
      endDeg: (center + 30) % 360,
      centerDeg: center,
      widthDeg: 60
    };
  }

  return null;
}

function parseSectors(markdown) {
  const sectionLines = extractSectionLines(markdown, "## Sector Layout");
  const table = parseMarkdownTableWithHeader(sectionLines);
  if (table.rows.length === 0) {
    throw new Error("No sector rows found in Sector Layout table.");
  }

  const sectors = table.rows.map((columns) => {
    if (columns.length < 4) {
      throw new Error(`Malformed sector row: ${columns.join(" | ")}`);
    }
    const [nameRaw, hemisphereRaw, azimuthRaw, statusRaw] = columns;
    const name = cleanText(nameRaw);
    const hemisphere =
      cleanText(hemisphereRaw).toLowerCase() === "lower" ? "lower" : "upper";
    const range = parseAngleRange(azimuthRaw);

    if (!range) {
      throw new Error(`Malformed azimuth bin for sector ${name}: ${azimuthRaw}`);
    }

    return {
      id: slugify(name),
      name,
      type: "human",
      hemisphere,
      angleCenterDeg: range.centerDeg,
      angleStartDeg: range.startDeg,
      angleEndDeg: range.endDeg,
      angleWidthDeg: range.widthDeg,
      pairKey: `${range.startDeg}-${range.endDeg}`,
      status: cleanText(statusRaw),
      adjacent: []
    };
  });

  const pairGroups = new Map();
  sectors.forEach((sector) => {
    if (!pairGroups.has(sector.pairKey)) {
      pairGroups.set(sector.pairKey, []);
    }
    pairGroups.get(sector.pairKey).push(sector);
  });

  sectors.forEach((sector) => {
    const paired = pairGroups
      .get(sector.pairKey)
      .filter((candidate) => candidate.name !== sector.name);
    sector.pairedSector = paired[0]?.name ?? null;
  });

  sectors.push(
    {
      id: "taklamakan",
      name: "Taklamakan",
      type: "alien",
      hemisphere: "upper",
      angleCenterDeg: 0,
      angleStartDeg: 330,
      angleEndDeg: 30,
      angleWidthDeg: 60,
      pairKey: "alien-upper-front",
      status: "Deep alien territory beyond the Euphratic front",
      adjacent: [],
      pairedSector: null
    },
    {
      id: "saharan",
      name: "Saharan",
      type: "alien",
      hemisphere: "lower",
      angleCenterDeg: 0,
      angleStartDeg: 330,
      angleEndDeg: 30,
      angleWidthDeg: 60,
      pairKey: "alien-lower-front",
      status: "Alien lower-front pressure axis toward Samsara",
      adjacent: [],
      pairedSector: null
    }
  );

  return sectors;
}

function deriveTags(system, status) {
  const tags = new Set();
  tags.add(status);
  tags.add(slugify(system.sector));
  if (system.region && system.region !== system.sector) {
    tags.add(slugify(system.region));
  }

  const notes = system.notes.toLowerCase();
  if (notes.includes("retaken")) tags.add("retaken");
  if (notes.includes("conquered")) tags.add("conquered");
  if (notes.includes("warfront")) tags.add("warfront");
  if (notes.includes("core world")) tags.add("core-world");

  return [...tags];
}

function canonicalizeSector(region, sectorNames) {
  const normalizedRegion = region.toLowerCase();

  if (
    normalizedRegion.includes("core") ||
    normalizedRegion.includes("earth orbit") ||
    normalizedRegion.includes("near optatum") ||
    normalizedRegion.includes("sol asteroid")
  ) {
    return "Core";
  }

  if (/\beuph/i.test(region)) {
    return "Euphratic";
  }
  if (/\btig\b/i.test(region)) {
    return "Tigric";
  }

  const matches = sectorNames
    .map((name) => ({ name, index: normalizedRegion.indexOf(name.toLowerCase()) }))
    .filter((entry) => entry.index >= 0)
    .sort((left, right) => left.index - right.index);

  if (matches.length > 0) {
    return matches[0].name;
  }

  return region;
}

function normalizeSystemHeader(label) {
  const normalized = cleanText(label).toLowerCase();
  if (normalized === "system") return "name";
  if (normalized.startsWith("x")) return "x";
  if (normalized.startsWith("y")) return "y";
  if (normalized.startsWith("z")) return "z";
  if (normalized.includes("dist")) return "distanceLy";
  if (normalized.includes("travel")) return "travelDays";
  if (normalized.includes("sector") || normalized.includes("region")) return "region";
  if (normalized.includes("real star") || normalized === "star") return "realStar";
  if (normalized.includes("notes")) return "notes";
  return normalized.replace(/[^a-z0-9]+/g, "");
}

function normalizeIncursionHeader(label) {
  const normalized = cleanText(label).toLowerCase();
  if (normalized === "id") return "id";
  if (normalized === "name") return "name";
  if (normalized === "kind") return "kind";
  if (normalized === "period") return "period";
  if (normalized.includes("route")) return "route";
  if (normalized.includes("anchor")) return "route";
  if (normalized.includes("note")) return "notes";
  if (normalized.includes("description")) return "notes";
  return normalized.replace(/[^a-z0-9]+/g, "");
}

function parseIncursions(markdown) {
  const sectionLines = extractSectionLines(markdown, "## Incursion Overlay");
  const table = parseMarkdownTableWithHeader(sectionLines);
  if (table.rows.length === 0) {
    throw new Error("No incursion rows found in Incursion Overlay table.");
  }

  const headers = table.header.map(normalizeIncursionHeader);

  return table.rows.map((columns) => {
    const row = {};
    headers.forEach((key, index) => {
      row[key] = columns[index] ?? "";
    });

    const id = slugify(cleanText(row.id));
    const name = cleanText(row.name);
    const kind = cleanText(row.kind);
    const period = cleanText(row.period);
    const route = cleanText(row.route);
    const notes = cleanText(row.notes);

    if (!id || !name || !kind || !period) {
      throw new Error(`Incursion row requires id, name, kind, and period: ${columns.join(" | ")}`);
    }

    const geometry = INCURSION_GEOMETRY[id];
    if (!geometry) {
      throw new Error(`Missing geometry definition for incursion id: ${id}`);
    }

    return {
      id,
      name,
      kind,
      period,
      route,
      description: notes || route,
      ...geometry
    };
  });
}

function parseSystems(markdown, zOffsets, sectors) {
  const sectionLines = extractSectionLines(markdown, "## System Coordinate Table");
  const table = parseMarkdownTableWithHeader(sectionLines);
  if (table.rows.length === 0) {
    throw new Error("No system rows found in System Coordinate Table.");
  }

  const headers = table.header.map(normalizeSystemHeader);
  const sectorNames = sectors.map((sector) => sector.name);

  const systems = table.rows.map((columns) => {
    const row = {};
    headers.forEach((key, index) => {
      row[key] = columns[index] ?? "";
    });

    const name = cleanText(row.name);
    const x = parseNumberLoose(row.x);
    const y = parseNumberLoose(row.y);
    const zFromMarkdown = parseNumberLoose(row.z);
    const distanceFromMarkdown = parseNumberLoose(row.distanceLy);
    const travelFromMarkdown = parseNumberLoose(row.travelDays);
    const region = cleanText(row.region);
    const sector = canonicalizeSector(region, sectorNames);
    const notes = cleanText(row.notes);
    const realStarRaw = cleanText(row.realStar);

    if (!name || !Number.isFinite(x) || !Number.isFinite(y)) {
      throw new Error(`System row requires name and numeric x/y: ${columns.join(" | ")}`);
    }

    const status = STATUS_OVERRIDES[name];
    if (!status) {
      throw new Error(`Missing status override for system: ${name}`);
    }

    const z =
      Number.isFinite(zFromMarkdown) ? zFromMarkdown : Number.isFinite(zOffsets[name]) ? zOffsets[name] : 0;
    const inferredDistance = Math.sqrt(x * x + y * y + z * z);
    const distanceLy = Number.isFinite(distanceFromMarkdown)
      ? distanceFromMarkdown
      : round1(inferredDistance);
    const travelDays = Number.isFinite(travelFromMarkdown)
      ? travelFromMarkdown
      : distanceLy === 0
        ? null
        : round1(distanceLy / FTL_LY_PER_DAY);

    const realStar = !realStarRaw || realStarRaw === "\u2014" ? null : realStarRaw;
    const safeNotes = !notes || notes === "\u2014" ? "" : notes;
    const id = slugify(name);

    return {
      id,
      name,
      x,
      y,
      z,
      distanceLy,
      travelDays,
      sector,
      region,
      status,
      realStar,
      notes: safeNotes,
      tags: deriveTags({ sector, region, notes: safeNotes }, status),
      isMajorLabel: MAJOR_LABEL_SYSTEMS.has(name)
    };
  });

  const seen = new Set();
  systems.forEach((system) => {
    if (seen.has(system.id)) {
      throw new Error(`Duplicate system id found: ${system.id}`);
    }
    seen.add(system.id);
  });

  return systems;
}

function summarizeSectors(systems) {
  const known = new Set(systems.map((system) => system.sector));
  return [...known].sort();
}

async function readOptionalJson(filepath) {
  try {
    const raw = await readFile(filepath, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error?.code === "ENOENT") {
      return {};
    }
    throw error;
  }
}

async function run() {
  const markdownRaw = await readFile(sourceMarkdownPath, "utf8");
  const zOffsets = await readOptionalJson(zOffsetsPath);
  const markdown = markdownRaw.replace(/\r\n/g, "\n");

  const sectors = parseSectors(markdown);
  const systems = parseSystems(markdown, zOffsets, sectors);
  const incursions = parseIncursions(markdown);

  const output = {
    meta: {
      title: "Human Space Map - To the Stars",
      units: "light-years",
      ftlLyPerDay: FTL_LY_PER_DAY,
      radiusLy: 400,
      sourceVersion: new Date().toISOString(),
      sourceFiles: ["human_space_map.md", "human_space_projection.svg"]
    },
    sectors,
    systems,
    incursions,
    enums: {
      statuses: [...new Set(systems.map((system) => system.status))].sort(),
      sectorsReferencedBySystems: summarizeSectors(systems)
    }
  };

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  process.stdout.write(
    `Wrote ${systems.length} systems to ${path.relative(repoRoot, outputPath)}\n`
  );
}

run().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exitCode = 1;
});
