// Keeps the GOAT numbers in assets/js/config.js up to date.
// Run by .github/workflows/goat-stats.yml a few times a day (no packages needed, Node 20+).
//
// Steph Curry: ESPN publishes his career regular-season totals, so we copy them.
// Dr. Messi:   ESPN has no single "career total" for him, so we watch the goals and
//              assists ESPN records for Inter Miami and Argentina (every competition
//              it lists) and add whatever is NEW since the last run to the totals in
//              config.js. The totals themselves stay the ones you set by hand, so a
//              manual correction in config.js is always respected.
// State for Messi lives in assets/data/goat-tracker.json (don't edit it by hand).
import { readFile, writeFile, mkdir } from "node:fs/promises";

const CONFIG = "assets/js/config.js";
const PAGE = "goats.html";
const STATE = "assets/data/goat-tracker.json";
const ESPN = "https://site.web.api.espn.com/apis/common/v3/sports";
const MESSI = 45843, CURRY = 3975;
const MESSI_TEAMS = [20232, 202]; // Inter Miami, Argentina

const getJSON = async (url) => {
  const res = await fetch(url, { headers: { "user-agent": "ejims-tv-site goat-stats (GitHub Actions)" } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return res.json();
};

async function curry() {
  const j = await getJSON(`${ESPN}/basketball/nba/athletes/${CURRY}/stats`);
  const cat = j.categories.find((c) => c.name === "totals");
  const val = (name) => cat.totals[cat.names.indexOf(name)];
  const threes = parseInt(String(val("threePointFieldGoalsMade-threePointFieldGoalsAttempted")).split("-")[0], 10);
  const points = parseInt(val("points"), 10);
  if (!(threes > 4000 && points > 25000)) throw new Error(`unexpected Curry totals ${threes}/${points}`);
  return { threes, points };
}

async function messiTracked() {
  let goals = 0, assists = 0;
  for (const team of MESSI_TEAMS) {
    const base = await getJSON(`${ESPN}/soccer/athletes/${MESSI}/stats?team=${team}`);
    const leagues = (base.filters.find((f) => f.name === "league") || { options: [] }).options.map((o) => o.value);
    for (const league of leagues) {
      const j = await getJSON(`${ESPN}/soccer/athletes/${MESSI}/stats?team=${team}&league=${league}`);
      for (const cat of j.categories || []) {
        const g = cat.names.indexOf("G"), a = cat.names.indexOf("A");
        if (g < 0) continue;
        for (const row of cat.statistics || []) {
          goals += parseInt(row.stats[g], 10) || 0;
          assists += parseInt(row.stats[a], 10) || 0;
        }
      }
    }
  }
  if (!(goals > 100)) throw new Error(`unexpected Messi tracked goals ${goals}`);
  return { goals, assists };
}

const readNum = (src, key) => parseInt((src.match(new RegExp(`${key}:\\s*(\\d+)`)) || [])[1], 10);
const setNum = (src, key, n) => src.replace(new RegExp(`(${key}:\\s*)\\d+`), `$1${n}`);
// The page also carries the numbers for visitors without JavaScript
const setPage = (src, attr, n) => src.replace(
  new RegExp(`data-count="\\d+" ${attr}>[\\d,]+`), `data-count="${n}" ${attr}>${n.toLocaleString("en")}`);

let config = await readFile(CONFIG, "utf8");
let page = await readFile(PAGE, "utf8");
const state = JSON.parse(await readFile(STATE, "utf8").catch(() => "{}"));
const changes = [];
let failures = 0;

try {
  const c = await curry();
  for (const [key, attr, n] of [["curryThrees", "data-curry-threes", c.threes], ["curryPoints", "data-curry-points", c.points]]) {
    const old = readNum(config, key);
    // only move forward, and ignore anything wildly off
    if (n > old && n - old < 400) {
      config = setNum(config, key, n); page = setPage(page, attr, n);
      changes.push(`${key} ${old} -> ${n}`);
    }
  }
} catch (e) { failures++; console.warn("Curry:", e.message); }

try {
  const now = await messiTracked();
  const before = state.messi;
  if (!before) {
    console.log("Messi: first run, remembering ESPN's count", now);
  } else {
    for (const [key, attr, field] of [["messiGoals", "data-messi-goals", "goals"], ["messiAssists", "data-messi-assists", "assists"]]) {
      const delta = now[field] - before[field];
      if (delta > 0 && delta < 20) {
        const old = readNum(config, key), n = old + delta;
        config = setNum(config, key, n); page = setPage(page, attr, n);
        changes.push(`${key} ${old} -> ${n}`);
      }
    }
  }
  state.messi = now;
} catch (e) { failures++; console.warn("Messi:", e.message); }

state.checked = new Date().toISOString();
await mkdir("assets/data", { recursive: true });
await writeFile(STATE, JSON.stringify(state, null, 2) + "\n");
if (changes.length) {
  const day = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
  config = config.replace(/\/\/ (Checked|Updated automatically) [^\n]*/, `// Updated automatically ${day} from ESPN (scripts/update-goat-stats.mjs).`);
  await writeFile(CONFIG, config);
  await writeFile(PAGE, page);
}
console.log(changes.length ? `Updated: ${changes.join(", ")}` : "No new goals or points.");
if (failures === 2) process.exit(1); // both feeds down: let GitHub flag it
