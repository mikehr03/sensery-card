/*
 * Sensery Card: air quality and live radar of a Sensery for Home Assistant.
 * https://github.com/mikehr03/sensery-card
 * MIT License, Mike Ehrenberg
 *
 * One file, no build step, no dependencies, no requests to the internet.
 */
const VERSION = "0.1.0";

/* ---------- Texts ---------- */

const TEXT = {
  de: {
    good: "Luft ist gut", veryGood: "Luft ist sehr gut", medium: "Luft ist mittel", bad: "Luft ist schlecht",
    ventilate: "Bitte lüften", offline: "Nicht erreichbar", waiting: "Warte auf Messwerte",
    since: "seit {0}", noData: "Keine Daten", goodUpTo: "gut bis {0}",
    temperature: "Temperatur", humidity: "Feuchte",
    pleasant: "Angenehm", cool: "Kühl", warm: "Warm",
    dry: "Trocken", slightlyDry: "Etwas trocken", ok: "Gut", slightlyHumid: "Etwas feucht", tooHumid: "Zu feucht",
    radar: "Radar", history: "Verlauf", nobody: "Niemand", person: "1 Person", people: "{0} Personen", present: "Anwesend",
    empty: "Niemand im Raum", moving: "{0} in Bewegung", still: "{0} ruhig", zone: "Zone {0}",
    radarOff: "Radar-Positionen sind ausgeschaltet. Einschalten kannst du sie in den Einstellungen der Karte.",
    radarNoData: "Das Radar meldet keine Daten",
    last24: "{0}, letzte 24 Stunden", range: "{0} bis {1}", at: "{0}: {1}", yesterday: "gestern", ago12: "vor 12 Std.", now: "jetzt",
    loading: "Verlauf wird geladen", noHistory: "Für diesen Wert gibt es keinen Verlauf",
    noDevice: "Kein Sensery gefunden", noDeviceHint: "Füge das Gerät zuerst über ESPHome in Home Assistant hinzu.",
    wrongDevice: "Dieses Gerät ist kein Sensery oder nicht mehr vorhanden", wrongDeviceHint: "Wähle in den Einstellungen der Karte ein anderes Gerät.",
    ring: "Luftqualität: {0}",
    edDevice: "Gerät", edPick: "Bitte wählen", edView: "Ansicht", edColors: "Farben", edName: "Name (optional)", edZone: "Name für Zone {0}",
    full: "Voll", air: "Luft", radarView: "Radar", compact: "Kompakt", auto: "Automatisch", dark: "Dunkel", light: "Hell",
    found: "{0} gefunden", missing: "{0} nicht gefunden", airValues: "CO₂, VOC, NOx, Temperatur und Feuchte", airSome: "{0} von 5 Luftwerten", presence: "Präsenz",
    posOn: "Radar-Positionen und Zonen sind eingeschaltet", posOff: "Radar-Positionen und Zonen sind noch ausgeschaltet", posMissing: "Dieses Gerät liefert keine Radar-Positionen",
    enable: "Einschalten", enabling: "Wird eingeschaltet", adminOnly: "Einschalten kann sie nur ein Administrator.",
    enabled: "Eingeschaltet. Home Assistant lädt das Gerät in etwa 30 Sekunden neu, danach erscheint das Radar.",
    enableError: "Das hat nicht geklappt: {0}",
    recorder: "Positionen ändern sich bis zu einmal pro Sekunde. Damit sie die Datenbank nicht füllen, schließe sie im Recorder aus.",
    how: "So geht es",
    cardDescription: "Luftqualität und Live-Radar deines Sensery auf einen Blick",
  },
  en: {
    good: "Air is good", veryGood: "Air is very good", medium: "Air is fair", bad: "Air is poor",
    ventilate: "Open a window", offline: "Unavailable", waiting: "Waiting for readings",
    since: "since {0}", noData: "No data", goodUpTo: "good up to {0}",
    temperature: "Temperature", humidity: "Humidity",
    pleasant: "Pleasant", cool: "Cool", warm: "Warm",
    dry: "Dry", slightlyDry: "Slightly dry", ok: "Good", slightlyHumid: "Slightly humid", tooHumid: "Too humid",
    radar: "Radar", history: "History", nobody: "Nobody", person: "1 person", people: "{0} people", present: "Occupied",
    empty: "Nobody in the room", moving: "{0} moving", still: "{0} still", zone: "Zone {0}",
    radarOff: "Radar positions are turned off. You can turn them on in the card settings.",
    radarNoData: "The radar reports no data",
    last24: "{0}, last 24 hours", range: "{0} to {1}", at: "{0}: {1}", yesterday: "yesterday", ago12: "12 h ago", now: "now",
    loading: "Loading history", noHistory: "There is no history for this value",
    noDevice: "No Sensery found", noDeviceHint: "Add the device to Home Assistant with ESPHome first.",
    wrongDevice: "This device is not a Sensery or no longer exists", wrongDeviceHint: "Pick another device in the card settings.",
    ring: "Air quality: {0}",
    edDevice: "Device", edPick: "Please select", edView: "View", edColors: "Colors", edName: "Name (optional)", edZone: "Name of zone {0}",
    full: "Full", air: "Air", radarView: "Radar", compact: "Compact", auto: "Automatic", dark: "Dark", light: "Light",
    found: "{0} found", missing: "{0} not found", airValues: "CO₂, VOC, NOx, temperature and humidity", airSome: "{0} of 5 air readings", presence: "Presence",
    posOn: "Radar positions and zones are turned on", posOff: "Radar positions and zones are still turned off", posMissing: "This device has no radar positions",
    enable: "Turn on", enabling: "Turning on", adminOnly: "Only an administrator can turn them on.",
    enabled: "Turned on. Home Assistant reloads the device in about 30 seconds, then the radar appears.",
    enableError: "That did not work: {0}",
    recorder: "Positions change up to once per second. Exclude them from the recorder so they do not fill your database.",
    how: "How to do it",
    cardDescription: "Air quality and live radar of your Sensery at a glance",
  },
};

// The firmware reports its ratings in German.
const RATING = {
  "Sehr gut": ["ok", "Very good"], Gut: ["ok", "Good"], Mittel: ["warn", "Fair"], Erhöht: ["warn", "Elevated"],
  Schlecht: ["bad", "Poor"], "Sehr schlecht": ["bad", "Very poor"],
};

/* ---------- Entities of the firmware ---------- */

// key: [domain, name in the firmware]. The name stays the same if someone renames the entity in Home Assistant.
const ENTITIES = {
  co2: ["sensor", "CO2"], co2Rating: ["sensor", "CO2 Bewertung"],
  voc: ["sensor", "VOC Index"], vocRating: ["sensor", "VOC Bewertung"],
  nox: ["sensor", "NOx Index"], noxRating: ["sensor", "NOx Bewertung"],
  roomTemp: ["sensor", "Raumtemperatur"], ownTemp: ["sensor", "Temperatur"],
  roomHum: ["sensor", "Raumfeuchte"], ownHum: ["sensor", "Luftfeuchtigkeit"],
  score: ["sensor", "Raumluft AQI"], quality: ["sensor", "Luftqualität"], ventilate: ["binary_sensor", "Lüften empfohlen"],
  radarPresence: ["binary_sensor", "Präsenz"], presence: ["binary_sensor", "Anwesenheit"],
  count: ["sensor", "Erkannte Personen"], movingCount: ["sensor", "Bewegte Personen"], stillCount: ["sensor", "Statische Personen"],
};
const POSITIONS = [];
for (let i = 1; i <= 3; i++) {
  for (const a of ["X", "Y"]) { ENTITIES[`t${i}${a}`] = ["sensor", `Ziel ${i} ${a}`]; POSITIONS.push(`t${i}${a}`); }
  for (const a of ["X1", "Y1", "X2", "Y2"]) { ENTITIES[`z${i}${a}`] = ["number", `Zone ${i} ${a}`]; POSITIONS.push(`z${i}${a}`); }
}

const slug = (s) => s.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_");

/** Finds the entities of a Sensery in a list of registry entries: {key: {id, disabled}} */
function matchEntities(entries) {
  const found = {};
  for (const [key, [domain, name]] of Object.entries(ENTITIES)) {
    const mine = entries.filter((e) => e.entity_id.startsWith(domain + "."));
    const suffix = "_" + slug(name);
    // The ID is only a fallback: "..._ld2450_temperatur" must not win over an exact name.
    const hit = mine.find((e) => (e.original_name ?? e.name) === name) ?? mine.find((e) => !e.original_name && e.entity_id.endsWith(suffix));
    if (hit) found[key] = { id: hit.entity_id, disabled: Boolean(hit.disabled_by) };
  }
  return found;
}
const isSensery = (found) => Boolean(found.co2 && found.score && found.count);

const byDevice = (entries) => {
  const map = new Map();
  for (const e of entries) {
    if (!e.device_id || (e.platform && e.platform !== "esphome")) continue;
    if (!map.has(e.device_id)) map.set(e.device_id, []);
    map.get(e.device_id).push(e);
  }
  return map;
};

/** All Sensery devices in a list of registry entries: Map(device_id -> entities) */
function findDevices(entries) {
  const out = new Map();
  for (const [id, list] of byDevice(entries)) {
    const found = matchEntities(list);
    if (isSensery(found)) out.set(id, found);
  }
  return out;
}

// hass.entities knows only enabled entities, the full registry also the disabled ones. Both are kept
// until Home Assistant hands out a new registry object, and are shared by all cards on the page.
let quickCache = {};
const quickDevices = (hass) => {
  if (quickCache.key !== hass.entities) quickCache = { key: hass.entities, value: findDevices(Object.values(hass.entities ?? {})) };
  return quickCache.value;
};
let fullCache = {};
const fullDevices = (hass) => {
  if (fullCache.key !== hass.entities) {
    const entry = { key: hass.entities };
    entry.value = hass.callWS({ type: "config/entity_registry/list" }).then(findDevices);
    entry.value.catch(() => { if (fullCache === entry) fullCache = {}; });
    fullCache = entry;
  }
  return fullCache.value;
};

// "Sensery Wohnzimmer" -> "Wohnzimmer", the logo already says Sensery.
const shortName = (name) => name.replace(/^sensery\s+/i, "");
const deviceName = (hass, id) => { const d = hass.devices?.[id]; return d?.name_by_user || d?.name || "Sensery"; };

/* ---------- Helpers ---------- */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fill = (s, ...v) => s.replace(/\{(\d)\}/g, (_, i) => v[i]);
const language = (hass) => ((hass?.locale?.language ?? hass?.language ?? "en").startsWith("de") ? "de" : "en");
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const MM = { mm: 1, cm: 10, m: 1000, in: 25.4, ft: 304.8, yd: 914.4 };

const LOGO = '<svg viewBox="0 0 512 512" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1=".2" x2="1" y2=".8"><stop stop-color="#22c5cf"/><stop offset="1" stop-color="#4ff0b8"/></linearGradient></defs><rect width="512" height="512" rx="130" fill="url(#lg)"/><g transform="translate(256 270) scale(1.72)"><path fill="#0b1f1d" transform="rotate(14)" d="M60-80A100 100 0 1 1-60-80A82 82 0 1 0 60-80Z"/><path fill="none" stroke="#0b1f1d" stroke-width="21" stroke-linecap="round" d="M-43-35c16-24 27-24 43-9s27 15 43-9M-43 11c16-24 27-24 43-9s27 15 43-9"/></g></svg>';
const CUBE = '<svg class="cube" viewBox="-80 -78 160 152" role="img"><ellipse class="glow" cy="-12" rx="78" ry="64"/><g stroke-linejoin="round" stroke-width="5"><path class="b1" d="M-56.3 32.5L0 65V30.6L-56.3-1.9Z"/><path class="b2" d="M56.3 32.5L0 65V30.6L56.3-1.9Z"/><path class="r2" d="M-56.3-5.5L0 27V5L-56.3-27.5Z"/><path class="r3" d="M56.3-5.5L0 27V5L56.3-27.5Z"/><path class="r1" d="M0-60L56.3-27.5L0 5L-56.3-27.5Z"/></g></svg>';
// [top, left, right] of the ring, in the colors of the LED traffic light
const RING = {
  green: ["#c9f7b0", "#4fdc3a", "#2fa81f"], lime: ["#d6f7a6", "#84ee2f", "#55b80b"], orange: ["#ffd9a0", "#ff9a2e", "#cf6f0c"],
  deep: ["#ffc09a", "#ff6a26", "#c94508"], red: ["#ffb0a8", "#f2392b", "#b3190f"], off: ["#7d8b90", "#5d6a6f", "#465156"],
};
const ringOf = (score) => (Number.isNaN(score) ? "off" : score >= 85 ? "green" : score >= 70 ? "lime" : score >= 50 ? "orange" : score >= 30 ? "deep" : "red");

// Radar drawing: 1 unit = 20 mm, the device sits at the bottom center (0, 300), range 6 m, field of view 120°
const SIN60 = Math.sin(Math.PI / 3);
const ARCS = [1, 2, 3, 4, 5, 6].map((r) => { const x = r * 50 * SIN60, y = 300 - r * 25; return `<path d="M${-x} ${y}A${r * 50} ${r * 50} 0 0 1 ${x} ${y}"/>`; }).join("");
const radarSvg = (mini) => `<svg class="radar${mini ? " mini" : ""}" viewBox="-272 -8 544 326" role="img"><path class="area" d="M0 300L-259.8 150A300 300 0 0 1 259.8 150Z"/><g class="net">${ARCS}<path d="M0 300L-259.8 150M0 300L259.8 150"/></g>${mini ? "" : [2, 4, 6].map((r) => `<text class="dist" x="5" y="${316 - r * 50}">${r} m</text>`).join("")}<g class="zones"></g><g class="trail"></g><g class="targets">${[1, 2, 3].map(() => `<g hidden><circle class="halo" r="${mini ? 34 : 20}"/><circle class="dot" r="${mini ? 17 : 9}"/></g>`).join("")}</g><rect class="dev" x="-15" y="297" width="30" height="11" rx="4"/></svg>`;

const BAR = '<span class="bar"><i></i><u></u></span>';

const STYLE = `
:host{display:block;height:100%}
ha-card{display:block;box-sizing:border-box;height:100%;overflow:hidden;container-type:inline-size;padding:18px;border-radius:var(--ha-card-border-radius,20px);background:var(--sc-card);color:var(--sc-ink);border-color:var(--sc-line);font-family:var(--ha-font-family-body,Roboto,system-ui,sans-serif);font-size:14px;line-height:1.4;
--sc-card:#141d1f;--sc-ink:#fff;--sc-sub:#aebbb9;--sc-accent:#36e2c4;--sc-net:rgba(54,226,196,.3);--sc-track:#38444a;--sc-tile:#1e292b;--sc-band:#5f9c76;--sc-line:#2b383a;--sc-ok:#8fe3a6;--sc-warn:#ffc27a;--sc-bad:#ff9a90;--sc-tab:#33484a;--sc-dot:#fff}
ha-card.light{--sc-card:#fff;--sc-ink:#10201e;--sc-sub:#52625f;--sc-accent:#0b7f76;--sc-net:rgba(11,127,118,.3);--sc-track:#dde5e3;--sc-tile:#f0f5f4;--sc-band:#8fcfa5;--sc-line:#dbe4e2;--sc-ok:#1c7440;--sc-warn:#8f5200;--sc-bad:#b3261e;--sc-tab:#fff;--sc-dot:#10201e}
ha-card.compact{padding:12px 14px}
[hidden]{display:none!important}
.stack{display:flex;flex-direction:column;gap:18px}
.head{display:flex;align-items:center;gap:12px}
.head>svg{width:38px;height:38px;flex:none}
.head>.title{flex:1;min-width:0}
h2{margin:0;font-size:18px;line-height:1.25;font-weight:700;letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sub{font-size:13px;color:var(--sc-sub)}
.who{display:flex;align-items:center;gap:7px;font-weight:600;white-space:nowrap}
.who svg{width:20px;height:20px;fill:var(--sc-sub)}
.who.on svg{fill:var(--sc-accent)}
button{font:inherit;color:inherit;border:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
button:focus-visible{outline:2px solid var(--sc-accent);outline-offset:2px}
.value{display:block;width:100%;box-sizing:border-box;text-align:left;border-radius:14px;background:var(--sc-tile);padding:11px 13px}
.hero{background:none;padding:0;margin-bottom:10px}
.hero .top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-right:14px}
.verdict{display:block;font-size:26px;line-height:1.15;font-weight:700;letter-spacing:-.02em}
.big{display:block;margin-top:10px;font-size:44px;line-height:1;font-weight:700;letter-spacing:-.035em;font-variant-numeric:tabular-nums;white-space:nowrap}
.big small{font-size:16px;font-weight:500;letter-spacing:0;color:var(--sc-sub)}
.cube{width:108px;flex:none;overflow:visible;display:block}
.cube .glow{fill:var(--r2);opacity:.34;filter:blur(16px)}
.cube .b1{fill:#2c3a41;stroke:#2c3a41}.cube .b2{fill:#1c272d;stroke:#1c272d}
.cube .r1{fill:var(--r1);stroke:var(--r1)}.cube .r2{fill:var(--r2);stroke:var(--r2)}.cube .r3{fill:var(--r3);stroke:var(--r3)}
.cube.off .glow{opacity:0}
.cube path{transition:fill .6s,stroke .6s}
.row{display:flex;justify-content:space-between;align-items:baseline;gap:6px}
.name{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis}
.num{font-size:20px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums;white-space:nowrap}
.num small{font-size:13px;font-weight:500;letter-spacing:0;color:var(--sc-sub)}
.note{display:block;font-size:13px;font-weight:600;color:var(--sc-sub)}
.hero .row .note+span{font-size:13px;color:var(--sc-sub)}
.ok{color:var(--sc-ok)}.warn{color:var(--sc-warn)}.bad{color:var(--sc-bad)}
.bar{display:block;position:relative;height:6px;border-radius:3px;background:var(--sc-track);margin:9px 0 7px}
.hero .bar{margin-top:16px}
.bar i{position:absolute;top:0;bottom:0;border-radius:3px;background:var(--sc-band)}
.bar u{position:absolute;top:-4px;width:14px;height:14px;box-sizing:border-box;margin-left:-7px;border-radius:50%;border:2px solid var(--sc-card);background:var(--sc-dot);transition:left .6s}
.bar u.warn{background:var(--sc-warn)}.bar u.bad{background:var(--sc-bad)}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tabs{display:flex;gap:4px;padding:4px;border-radius:15px;background:var(--sc-tile);margin-bottom:14px}
.tabs button{flex:1;height:44px;border-radius:11px;font-weight:600;background:none;color:var(--sc-sub)}
.tabs button[aria-pressed=true]{background:var(--sc-tab);color:var(--sc-ink)}
.radar{display:block;width:100%;font-family:inherit}
.radar .area{fill:var(--sc-accent);fill-opacity:.05}
.radar .net{fill:none;stroke:var(--sc-net);stroke-width:1.2}
.radar.mini .net{stroke-width:3}
.radar text{font-size:14px;fill:var(--sc-sub)}
.radar .zones rect{fill:var(--sc-accent);fill-opacity:.06;stroke:var(--sc-accent);stroke-width:1.6}
.radar.mini .zones rect{stroke-width:3}
.radar .zones .in rect{fill-opacity:.22}
.radar .zones text{fill:var(--sc-ink);font-weight:600;stroke:var(--sc-card);stroke-width:4;stroke-linejoin:round;paint-order:stroke}
.radar .targets>g{transition:transform 1s linear}
.radar .targets>g.jump{transition:none}
.radar .halo{fill:var(--sc-dot);opacity:.2}
.radar .dot{fill:var(--sc-dot);stroke:var(--sc-card);stroke-width:2}
.radar .moving .halo,.radar .moving .dot,.radar .dev,.radar .trail{fill:var(--sc-accent)}
.radar.off{opacity:.45}
.caption{margin:6px 0 0;min-height:20px;line-height:20px;text-align:center;color:var(--sc-sub)}
.hist .title{font-size:15px;font-weight:700}
.hist .row span:last-child{font-size:13px;color:var(--sc-sub);font-variant-numeric:tabular-nums}
.hist svg{display:block;width:100%;margin-top:10px;touch-action:pan-y;font-family:inherit}
.hist text{font-size:12.5px;fill:var(--sc-sub);font-variant-numeric:tabular-nums}
.hist .lines{stroke:var(--sc-net)}
.hist .curve{fill:none;stroke:var(--sc-accent);stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round}
.hist .end{fill:var(--sc-accent);stroke:var(--sc-card);stroke-width:2}
.hist .cursor{stroke:var(--sc-sub)}
.small{display:flex;align-items:center;gap:14px;width:100%;background:none;padding:0;text-align:left}
.small .cube{width:58px}
.small .txt{flex:1;min-width:0}
.small h2{font-size:17px}
.small .note{font-size:14px}
.small .sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.small .mini{width:92px;flex:none}
.message{padding:6px 2px}.message h2{white-space:normal}.message p{margin:4px 0 0;color:var(--sc-sub)}
@container (max-width:400px){.grid .row{gap:4px}.grid .name{font-size:13px;letter-spacing:-.01em}.grid .num{font-size:18px}.grid .num small{font-size:12px}.value:not(.hero){padding:11px 10px}.radar text{font-size:17px}.hist text{font-size:15px}}
@container (max-width:200px){.small .more{display:none}.small .cube{width:46px}}
@container (max-width:330px){.verdict{font-size:22px}.big{font-size:36px}.cube{width:84px}.value:not(.hero){padding:10px}.grid .num{font-size:16px}.grid .name{font-size:12px}.num small{font-size:12px}.small .mini{display:none}.hero .top{padding-right:6px}}
@container (max-width:300px){.grid{grid-template-columns:minmax(0,1fr)}}
@container (max-width:250px){.hero .cube{display:none}.who span{display:none}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;

const PERSON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z"/></svg>';

const VIEWS = ["full", "air", "radar", "compact"];
const THEMES = ["auto", "dark", "light"];
const HOUR = 3600e3;

/* ---------- Card ---------- */

class SenseryCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._tab = "radar";
    this._pick = "co2";
    this._trails = [[], [], []];
    this._history = {};
  }

  static getConfigElement() { return document.createElement("sensery-card-editor"); }
  static getStubConfig(hass) {
    const first = hass ? quickDevices(hass).keys().next().value : undefined;
    return first ? { device: first } : {};
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    if (config.view !== undefined && !VIEWS.includes(config.view)) throw new Error(`view: ${VIEWS.join(", ")}`);
    if (config.theme !== undefined && !THEMES.includes(config.theme)) throw new Error(`theme: ${THEMES.join(", ")}`);
    if (config.zone_names !== undefined && !Array.isArray(config.zone_names)) throw new Error("zone_names: list of up to 3 names");
    if (this._config?.device !== config.device) { this._found = undefined; this._registry = undefined; this._history = {}; this._trails = [[], [], []]; }
    this._config = config;
    this._layout = undefined;
    this._refresh();
  }

  set hass(hass) {
    const before = this._hass;
    this._hass = hass;
    if (before && this._layout && !this._changed(before, hass)) return;
    this._refresh();
  }
  get hass() { return this._hass; }

  connectedCallback() {
    // Keeps "since" and the history up to date while the values stand still.
    this._timer = setInterval(() => this._refresh(), 60e3);
    this._refresh();
  }
  disconnectedCallback() { clearInterval(this._timer); }

  getCardSize() { return { full: 16, air: 9, radar: 8, compact: 2 }[this._view]; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }

  get _view() { return this._config?.view ?? "full"; }

  // Home Assistant sets hass on every state change in the house. Only redraw for our own.
  _changed(a, b) {
    if (a.entities !== b.entities || a.devices !== b.devices || a.themes !== b.themes || a.locale !== b.locale || a.language !== b.language) return true;
    return Object.values(this._found ?? {}).some(({ id }) => a.states[id] !== b.states[id]);
  }

  _resolve() {
    const hass = this._hass, wanted = this._config.device;
    const take = (devices) => { const id = wanted ?? devices.keys().next().value; this._device = id; return devices.get(id); };
    if (this._registry !== hass.entities) {
      this._registry = hass.entities;
      const quick = take(quickDevices(hass));
      this._found = quick ?? this._found;
      this._pending = true;
      const key = hass.entities;
      fullDevices(hass).then((devices) => {
        if (this._registry !== key || this._config.device !== wanted) return;
        this._found = take(devices);
      }).catch(() => { this._found = quick; }).finally(() => { if (this._registry === key) { this._pending = false; this._refresh(); } });
    }
  }

  _state(key) {
    const f = this._found?.[key];
    return f && !f.disabled ? this._hass.states[f.id] : undefined;
  }
  _text(key) { const s = this._state(key)?.state; return s === undefined || s === "unavailable" || s === "unknown" ? undefined : s; }
  _num(key) { const t = this._text(key); return t === undefined || t === "" ? NaN : Number(t); }
  _mm(key) { return this._num(key) * (MM[this._state(key)?.attributes.unit_of_measurement] ?? 1); }
  _format(v, digits = 0) { return new Intl.NumberFormat(this._hass.locale?.language ?? this._hass.language, { maximumFractionDigits: digits, minimumFractionDigits: digits, useGrouping: false }).format(v); }
  _time(date) {
    const opts = { hour: "2-digit", minute: "2-digit" };
    if (this._hass.locale?.time_format === "12") opts.hour12 = true;
    if (this._hass.locale?.time_format === "24") opts.hourCycle = "h23";
    if (Date.now() - date > 12 * HOUR && new Date().toDateString() !== new Date(date).toDateString()) { opts.day = "2-digit"; opts.month = "2-digit"; }
    return new Intl.DateTimeFormat(this._hass.locale?.language, opts).format(date);
  }

  _refresh() {
    if (!this._config || !this._hass || !this.isConnected) return;
    this._t = TEXT[language(this._hass)];
    this._resolve();
    const t = this._t, dark = this._config.theme === "dark" || (this._config.theme !== "light" && this._hass.themes?.darkMode !== false);
    const mode = !this._found ? (this._pending ? "wait" : "message") : this._view;
    const layout = [mode, language(this._hass)].join();
    if (layout !== this._layout) { this._layout = layout; this._build(mode); }
    this._card.classList.toggle("light", !dark);
    if (mode === "message") {
      this._put("title", this._config.device ? t.wrongDevice : t.noDevice);
      this._put("hint", this._config.device ? t.wrongDeviceHint : t.noDeviceHint);
    }
    if (mode === "wait" || mode === "message") return;
    this._update();
  }

  /* Builds the frame once. _update() then only touches what changed, so focus and transitions survive. */
  _build(mode) {
    const t = this._t;
    const tile = (id) => `<button type="button" class="value" data-pick="${id}"><span class="row"><span class="name" data-f="${id}.name"></span><span class="num"><span data-f="${id}.value"></span><small data-f="${id}.unit"></small></span></span>${BAR}<span class="note" data-f="${id}.note"></span></button>`;
    const air = `<div><button type="button" class="value hero" data-pick="co2"><span class="top"><span><span class="verdict" data-f="verdict"></span><span class="big"><span data-f="co2.value"></span><small> ppm CO₂</small></span></span>${CUBE}</span>${BAR}<span class="row"><span class="note" data-f="co2.note"></span><span>${esc(fill(t.goodUpTo, 1000))}</span></span></button><div class="grid">${["temp", "hum", "voc", "nox"].map(tile).join("")}</div></div>`;
    const radar = `<div data-f="radarBox">${radarSvg(false)}<p class="caption" data-f="caption"></p></div>`;
    const lower = mode === "full"
      ? `<div><div class="tabs"><button type="button" data-tab="radar">${t.radar}</button><button type="button" data-tab="history">${t.history}</button></div>${radar}<div class="hist" data-f="histBox" hidden><div class="row"><span class="title" data-f="histTitle"></span><span data-f="histInfo"></span></div><div data-f="chart"></div></div></div>`
      : mode === "radar" ? radar : "";
    const head = `<div class="head">${LOGO}<div class="title"><h2 data-f="title"></h2><div class="sub" data-f="sub"></div></div><div class="who" data-f="who">${PERSON}<span data-f="people"></span></div></div>`;
    const body = {
      wait: "", message: `<div class="message"><h2 data-f="title"></h2><p data-f="hint"></p></div>`,
      compact: `<button type="button" class="small" data-pick="co2">${CUBE}<div class="txt"><h2 data-f="title"></h2><div class="note" data-f="verdict"></div><div class="sub"><span data-f="sub"></span><span class="more" data-f="more"></span></div></div>${radarSvg(true)}</button>`,
    }[mode] ?? `<div class="stack">${head}${mode === "radar" ? "" : air}${lower}</div>`;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card class="${mode === "compact" ? "compact" : ""}">${body}</ha-card>`;
    this._card = this.shadowRoot.querySelector("ha-card");
    this._f = {};
    for (const el of this.shadowRoot.querySelectorAll("[data-f]")) this._f[el.dataset.f] = el;
    this._radarEl = this.shadowRoot.querySelector(".radar");
    this._cube = this.shadowRoot.querySelector(".cube");
    this._zoneKey = undefined;
    this._chartKey = undefined;
    for (const el of this.shadowRoot.querySelectorAll("[data-pick]")) el.addEventListener("click", () => this._select(el.dataset.pick));
    for (const el of this.shadowRoot.querySelectorAll("[data-tab]")) el.addEventListener("click", () => { this._tab = el.dataset.tab; this._refresh(); });
    this._f.chart?.addEventListener("pointermove", (ev) => this._hover(ev));
    this._f.chart?.addEventListener("pointerleave", () => this._hover());
  }

  _put(name, text) { const el = this._f[name]; if (el && el.textContent !== text) el.textContent = text; }

  _select(id) {
    if (this._view === "full") { this._pick = id; this._tab = "history"; this._refresh(); return; }
    const entityId = this._found?.[this._source(id)]?.id;
    if (entityId) this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId } }));
  }

  // The room value can come from an external sensor. Older firmware only has the built-in one.
  _source(id) {
    if (id === "temp") return this._found.roomTemp && !this._found.roomTemp.disabled ? "roomTemp" : "ownTemp";
    if (id === "hum") return this._found.roomHum && !this._found.roomHum.disabled ? "roomHum" : "ownHum";
    return id;
  }

  _value(id) {
    const t = this._t, de = t === TEXT.de, key = this._source(id), v = this._num(key);
    const rated = (rating, min, max, lo, hi) => {
      const text = this._text(rating), r = RATING[text];
      return { min, max, lo, hi, note: r ? (de ? text : r[1]) : t.noData, level: r?.[0] ?? "" };
    };
    const base = {
      co2: () => ({ name: "CO₂", unit: " ppm", ...rated("co2Rating", 400, 2000, 400, 1000) }),
      voc: () => ({ name: "VOC", unit: "", ...rated("vocRating", 0, 500, 0, 150) }),
      nox: () => ({ name: "NOx", unit: "", ...rated("noxRating", 0, 100, 0, 20) }),
      temp: () => {
        const unit = this._state(key)?.attributes.unit_of_measurement ?? "°C", c = unit === "°F" ? (v - 32) / 1.8 : v;
        return { name: t.temperature, unit: " " + unit, digits: 1, at: c, min: 14, max: 28, lo: 19, hi: 23, note: c < 19 ? t.cool : c <= 23 ? t.pleasant : t.warm, level: c < 19 || c > 23 ? "warn" : "ok" };
      },
      hum: () => ({ name: t.humidity, unit: " %", min: 20, max: 80, lo: 40, hi: 60, ...(v < 30 ? { note: t.dry, level: "warn" } : v < 40 ? { note: t.slightlyDry, level: "warn" } : v <= 60 ? { note: t.ok, level: "ok" } : v < 65 ? { note: t.slightlyHumid, level: "warn" } : { note: t.tooHumid, level: "bad" }) }),
    }[id]();
    const none = Number.isNaN(v);
    return { id, v, none, digits: 0, at: v, ...base, ...(none ? { note: t.noData, level: "" } : {}), text: none ? "–" : this._format(v, base.digits ?? 0) };
  }

  _update() {
    const t = this._t, co2 = this._value("co2"), others = ["temp", "hum", "voc", "nox"].map((id) => this._value(id));
    const known = Object.values(this._found).filter((f) => !f.disabled).map((f) => this._hass.states[f.id]).filter(Boolean);
    const gone = known.filter((s) => s.state === "unavailable");
    const offline = known.length === 0 || gone.length === known.length;
    const quality = this._text("quality"), level = RATING[quality]?.[0];
    const [verdict, tone] = offline ? [t.offline, ""] : co2.none && !level ? [t.waiting, ""]
      : this._text("ventilate") === "on" ? [t.ventilate, co2.level === "bad" ? "bad" : "warn"]
      : quality === "Sehr gut" ? [t.veryGood, "ok"] : quality === "Gut" ? [t.good, "ok"] : quality === "Mittel" ? [t.medium, "warn"] : level === "bad" ? [t.bad, "bad"] : [t.waiting, ""];
    const since = offline && gone.length ? fill(t.since, this._time(Math.max(...gone.map((s) => new Date(s.last_changed).getTime())))) : "";

    this._put("title", this._config.name || shortName(deviceName(this._hass, this._device)));
    this._put("verdict", verdict);
    if (this._view === "compact") {
      this._f.verdict.className = "note " + tone;
      this._put("sub", offline ? since : co2.text + " ppm");
      this._put("more", offline ? "" : ["", others[0].text + others[0].unit, others[1].text + " %"].join(" · "));
    } else {
      this._put("sub", offline ? [t.offline, since].filter(Boolean).join(" ") : "Sensery");
    }
    if (this._cube) {
      const ring = offline ? "off" : ringOf(this._num("score")), c = RING[ring];
      c.forEach((color, i) => this._cube.style.setProperty("--r" + (i + 1), color));
      this._cube.classList.toggle("off", ring === "off");
      this._cube.setAttribute("aria-label", fill(t.ring, verdict));
    }
    for (const w of [co2, ...others]) this._updateValue(w);
    this._updatePresence(offline);

    if (this._view === "full") {
      const hist = this._tab === "history";
      for (const el of this.shadowRoot.querySelectorAll("[data-tab]")) el.setAttribute("aria-pressed", String(el.dataset.tab === this._tab));
      this._f.radarBox.hidden = hist;
      this._f.histBox.hidden = !hist;
      if (hist) this._updateHistory(this._value(this._pick));
    }
  }

  _updateValue(w) {
    const note = this._f[w.id + ".note"];
    if (!note) return;
    if (w.id !== "co2") { this._put(w.id + ".name", w.name); this._put(w.id + ".unit", w.none ? "" : w.unit); }
    this._put(w.id + ".value", w.text);
    this._put(w.id + ".note", w.note);
    note.className = "note " + w.level;
    const bar = note.closest("button").querySelector(".bar"), pos = (x) => clamp((x - w.min) / (w.max - w.min) * 100, 0, 100);
    bar.firstChild.style.left = pos(w.lo) + "%";
    bar.firstChild.style.width = pos(w.hi) - pos(w.lo) + "%";
    bar.lastChild.hidden = w.none;
    bar.lastChild.className = w.level === "ok" ? "" : w.level;
    if (!w.none) bar.lastChild.style.left = pos(w.at) + "%";
  }

  /* ----- Radar ----- */

  _zones() {
    return [1, 2, 3].flatMap((i) => {
      const [x1, y1, x2, y2] = ["X1", "Y1", "X2", "Y2"].map((a) => this._mm(`z${i}${a}`));
      if (!(Math.abs(x2 - x1) > 0 && Math.abs(y2 - y1) > 0)) return [];
      const name = this._config.zone_names?.[i - 1];
      return [{ name: name || fill(this._t.zone, i), x1: Math.min(x1, x2), x2: Math.max(x1, x2), y1: Math.min(y1, y2), y2: Math.max(y1, y2) }];
    });
  }

  _targets() {
    const now = Date.now(), out = [];
    for (let i = 0; i < 3; i++) {
      const x = this._mm(`t${i + 1}X`), y = this._mm(`t${i + 1}Y`), trail = this._trails[i];
      // The radar reports 0/0 for a target that is not there.
      if (Number.isNaN(x + y) || (x === 0 && y === 0)) { trail.length = 0; continue; }
      const last = trail[trail.length - 1];
      if (!last || last.x !== x || last.y !== y) {
        // X and Y arrive one after the other. Merge them into one step.
        if (last && now - last.time < 300) { last.x = x; last.y = y; } else trail.push({ x, y, time: now });
      }
      while (trail.length > 6) trail.shift();
      const old = trail.find((p) => now - p.time < 6000);
      out.push({ slot: i, x, y, way: old ? Math.hypot(x - old.x, y - old.y) : 0 });
    }
    // The device says how many people move, the way they went says who.
    const count = this._num("movingCount");
    const moving = Number.isNaN(count) ? out.filter((p) => p.way > 250) : count >= out.length ? out : out.filter((p) => p.way > 0).sort((a, b) => b.way - a.way).slice(0, count);
    for (const p of out) p.moving = moving.includes(p);
    return out;
  }

  _updatePresence(offline) {
    const t = this._t, radarOn = Boolean(this._state("t1X") && this._state("t1Y"));
    const targets = offline || !radarOn ? [] : this._targets(), zones = radarOn ? this._zones() : [];
    const count = this._num("count"), n = offline || Number.isNaN(count) ? 0 : count;
    const someone = n > 0 || (!offline && (this._text("presence") === "on" || this._text("radarPresence") === "on"));
    this._put("people", offline ? "–" : n === 1 ? t.person : n > 1 ? fill(t.people, n) : someone ? t.present : t.nobody);
    this._f.who?.classList.toggle("on", someone);
    if (!this._radarEl) return;

    for (const z of zones) z.count = targets.filter((p) => p.x >= z.x1 && p.x <= z.x2 && p.y >= z.y1 && p.y <= z.y2).length;
    const mini = this._view === "compact", X = (v) => v / 20, Y = (v) => 300 - v / 20;
    const zoneHtml = zones.map((z) => `<g class="${z.count ? "in" : ""}"><rect x="${X(z.x1)}" y="${Y(z.y2)}" width="${X(z.x2 - z.x1)}" height="${X(z.y2 - z.y1)}" rx="6"/>${mini ? "" : `<text x="${X(z.x1) + 1}" y="${Y(z.y2) - (Y(z.y2) < 18 ? -17 : 6)}">${esc(z.name)}</text>`}</g>`).join("");
    if (zoneHtml !== this._zoneKey) { this._zoneKey = zoneHtml; this._radarEl.querySelector(".zones").innerHTML = zoneHtml; }
    this._radarEl.querySelectorAll(".targets>g").forEach((g, i) => {
      const p = targets.find((q) => q.slot === i), was = g.hasAttribute("hidden");
      g.toggleAttribute("hidden", !p);
      if (!p) return;
      g.classList.toggle("jump", was); // a new person appears in place instead of sliding in
      g.classList.toggle("moving", p.moving);
      g.style.transform = `translate(${X(p.x)}px, ${Y(p.y)}px)`;
    });
    if (!mini) {
      this._radarEl.querySelector(".trail").innerHTML = targets.filter((p) => p.moving).flatMap((p) => this._trails[p.slot].slice(0, -1).reverse().slice(0, 4)
        .map((q, i) => `<circle cx="${X(q.x)}" cy="${Y(q.y)}" r="${5 - i}" opacity="${0.5 - i * 0.1}"/>`)).join("");
    }
    this._radarEl.classList.toggle("off", offline || !radarOn);

    const inZones = zones.filter((z) => z.count).map((z) => `${z.name}: ${z.count}`);
    const moving = targets.filter((p) => p.moving).length, still = targets.length - moving;
    const free = this._state("radarPresence");
    const caption = offline ? t.offline : !radarOn ? (this._pending ? "" : t.radarOff) : this._text("t1X") === undefined && !targets.length && this._text("count") === undefined ? t.radarNoData
      : targets.length ? [...inZones, moving && fill(t.moving, moving), still && fill(t.still, still)].filter(Boolean).join(" · ")
      : free?.state === "off" ? `${t.empty}, ${fill(t.since, this._time(new Date(free.last_changed).getTime()))}` : t.empty;
    this._put("caption", caption);
    this._radarEl.setAttribute("aria-label", caption || t.radar);
  }

  /* ----- History ----- */

  _updateHistory(w) {
    const t = this._t, id = this._found[this._source(w.id)]?.id, h = this._history[id];
    this._put("histTitle", fill(t.last24, w.name));
    if (id && (!h || (!h.loading && Date.now() - h.time > 5 * 60e3))) this._load(id);
    const data = this._history[id]?.points;
    const key = [id, this._history[id]?.time, language(this._hass)].join();
    if (key === this._chartKey) return;
    this._chartKey = key;
    this._chart = undefined;
    if (!data || data.filter((p) => p).length < 2) {
      this._put("histInfo", "");
      this._f.chart.innerHTML = `<svg viewBox="0 0 444 260"><text x="222" y="130" text-anchor="middle">${esc(id && !data ? t.loading : t.noHistory)}</text></svg>`;
      return;
    }
    const values = data.filter((p) => p).map((p) => p[1]), lo = Math.min(...values), hi = Math.max(...values);
    // Axis with round numbers. An even number of steps, so the middle line is round too.
    const raw = Math.max(hi - lo, w.digits ? 1 : 2) / 2, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((f) => f * mag).find((s) => s >= raw && Math.floor(lo / s * 5) * s / 5 + 2 * s >= hi) ?? 20 * mag;
    const min = Math.floor(lo / step * 5) * step / 5, max = min + 2 * step, digits = Number.isInteger(step) && Number.isInteger(min) ? 0 : 1;
    const end = this._history[id].end, X = (time) => 44 + (time - (end - 24 * HOUR)) / (24 * HOUR) * 394, Y = (v) => 226 - (v - min) / (max - min) * 212;
    let d = "", pen = false;
    for (const p of data) { if (!p) { pen = false; continue; } d += `${pen ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`; pen = true; }
    const last = data[data.length - 1];
    const range = fill(t.range, this._format(lo, w.digits), this._format(hi, w.digits)) + w.unit;
    this._chart = { X, Y, data, range, w };
    this._put("histInfo", range);
    this._f.chart.innerHTML = `<svg viewBox="0 0 444 260" role="img" aria-label="${esc(fill(t.last24, w.name) + ": " + range)}"><path class="lines" d="M44 14H444M44 120H444M44 226H444"/><g text-anchor="end">${[[max, 18], [min + step, 124], [min, 230]].map(([v, y]) => `<text x="36" y="${y}">${this._format(v, digits)}</text>`).join("")}</g><text x="44" y="252">${t.yesterday}</text><text x="244" y="252" text-anchor="middle">${t.ago12}</text><text x="444" y="252" text-anchor="end">${t.now}</text><path class="cursor" d=""/><path class="curve" d="${d}"/>${last ? `<circle class="end" cx="${X(last[0])}" cy="${Y(last[1])}" r="5"/>` : ""}</svg>`;
  }

  async _load(id) {
    const h = (this._history[id] ??= {});
    h.loading = true;
    const end = Date.now(), start = end - 24 * HOUR;
    let points = [];
    try {
      const res = await this._hass.callWS({ type: "history/history_during_period", start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true });
      // Average per 6 minutes. null = the device was not reachable, the line has a gap there.
      const size = 24 * HOUR / 240, buckets = new Map();
      const all = (res[id] ?? []).map((p) => [Math.max(start, (p.lu ?? p.lc) * 1000), p.s === "" ? NaN : Number(p.s)]);
      all.forEach(([time, v], i) => {
        const until = all[i + 1]?.[0] ?? end;
        if (Number.isNaN(v)) { if (until - time > size) buckets.set(time, null); return; }
        const b = Math.floor((time - start) / size), entry = buckets.get(b);
        if (entry) { entry.sum += v; entry.n++; } else buckets.set(b, { time, sum: v, n: 1 });
      });
      points = [...buckets.values()].map((b) => b && [b.time, b.sum / b.n]);
      const now = all[all.length - 1];
      if (now && !Number.isNaN(now[1])) points.push([end, now[1]]);
    } catch (err) {
      console.warn("sensery-card: history failed", err);
    }
    this._history[id] = { points, end, time: Date.now() };
    this._refresh();
  }

  _hover(ev) {
    const c = this._chart, svg = this._f.chart?.querySelector("svg"), cursor = svg?.querySelector(".cursor");
    if (!c || !cursor) return;
    if (!ev) { cursor.setAttribute("d", ""); this._put("histInfo", c.range); return; }
    const box = svg.getBoundingClientRect(), x = (ev.clientX - box.left) / box.width * 444;
    const p = c.data.filter((q) => q).reduce((a, b) => (Math.abs(c.X(b[0]) - x) < Math.abs(c.X(a[0]) - x) ? b : a));
    cursor.setAttribute("d", `M${c.X(p[0])} 14V226`);
    this._put("histInfo", fill(this._t.at, this._time(p[0]), this._format(p[1], c.w.digits) + c.w.unit));
  }
}

/* ---------- Editor ---------- */

const EDITOR_STYLE = `
:host{display:block;color:var(--primary-text-color);font-family:var(--ha-font-family-body,Roboto,system-ui,sans-serif);font-size:14px;line-height:1.4}
[hidden]{display:none!important}
form{display:flex;flex-direction:column;gap:20px}
label,fieldset{display:flex;flex-direction:column;gap:6px;font-weight:600;border:0;margin:0;padding:0;min-width:0}
legend{padding:0;margin-bottom:6px}
select,input{box-sizing:border-box;width:100%;height:46px;font:inherit;font-weight:400;font-size:15px;color:inherit;background:var(--secondary-background-color);border:1px solid var(--outline-color,var(--divider-color));border-radius:12px;padding:0 12px}
select option{background:var(--card-background-color);color:var(--primary-text-color)}
.seg{display:flex;gap:4px;padding:4px;border-radius:15px;background:var(--secondary-background-color)}
.seg button{flex:1;min-width:0;height:44px;border:0;border-radius:11px;background:none;color:var(--secondary-text-color);font:inherit;font-weight:600;cursor:pointer}
.seg button[aria-pressed=true]{background:var(--card-background-color);color:var(--primary-text-color);box-shadow:0 1px 4px rgba(0,0,0,.25)}
:focus-visible{outline:2px solid var(--primary-color);outline-offset:1px}
.zones{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}
ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
li{display:flex;align-items:center;gap:10px}
li svg{width:20px;height:20px;flex:none;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;stroke:var(--success-color,#43a047)}
li.no svg{stroke:var(--warning-color,#ffa600)}
li span{flex:1}
.enable{height:44px;padding:0 16px;border:0;border-radius:12px;background:#36e2c4;color:#0b1f1d;font:inherit;font-weight:700;cursor:pointer}
.enable:disabled{opacity:.6;cursor:default}
.hint{margin:0;font-size:13px;color:var(--secondary-text-color)}
.hint a{color:var(--primary-color)}
`;
const RECORDER_URL = "https://github.com/mikehr03/sensery-card#recorder";

class SenseryCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }
  setConfig(config) { this._config = config; this._render(); }
  set hass(hass) {
    const before = this._hass;
    this._hass = hass;
    if (!before || before.entities !== hass.entities) this._loadDevices();
    if (!before || before.locale !== hass.locale) this._render();
  }

  async _loadDevices() {
    const key = this._hass.entities;
    let devices;
    try { devices = await fullDevices(this._hass); } catch { devices = quickDevices(this._hass); }
    if (this._hass.entities !== key) return;
    this._devices = devices;
    this._render();
  }

  _set(key, value) {
    const config = { ...this._config };
    if (value === undefined || value === "") delete config[key]; else config[key] = value;
    this._config = config;
    this._render();
    this.dispatchEvent(new CustomEvent("config-changed", { bubbles: true, composed: true, detail: { config } }));
  }

  _setZone(i, value) {
    const names = [0, 1, 2].map((k) => (k === i ? value : this._config.zone_names?.[k] ?? ""));
    this._set("zone_names", names.some((n) => n) ? names : undefined);
  }

  async _enable(found) {
    const off = POSITIONS.map((k) => found[k]).filter((f) => f?.disabled);
    this._busy = true; this._error = undefined; this._render();
    try {
      for (const f of off) await this._hass.callWS({ type: "config/entity_registry/update", entity_id: f.id, disabled_by: null });
      this._done = this._config.device;
      setTimeout(() => { this._done = undefined; this._render(); }, 45e3); // by then the radar is there
    } catch (err) {
      this._error = err?.message ?? String(err);
    }
    fullCache = {}; // read the registry again, some may be on even after an error
    this._busy = false;
    await this._loadDevices();
  }

  _render() {
    if (!this._hass || !this._config) return;
    const t = TEXT[language(this._hass)], c = this._config, devices = this._devices ?? new Map();
    if (this._lang !== t) {
      this._lang = t;
      const seg = (key, values, labels) => `<fieldset><legend>${key === "view" ? t.edView : t.edColors}</legend><div class="seg">${values.map((v, i) => `<button type="button" data-key="${key}" data-value="${v}">${labels[i]}</button>`).join("")}</div></fieldset>`;
      this.shadowRoot.innerHTML = `<style>${EDITOR_STYLE}</style><form><label>${t.edDevice}<select id="device"></select></label><div id="status"></div>${seg("view", VIEWS, [t.full, t.air, t.radarView, t.compact])}${seg("theme", THEMES, [t.auto, t.dark, t.light])}<label>${t.edName}<input id="name" type="text" maxlength="40"></label><div class="zones">${[0, 1, 2].map((i) => `<label>${fill(t.edZone, i + 1)}<input data-zone="${i}" type="text" maxlength="16"></label>`).join("")}</div></form>`;
      const $ = (s) => this.shadowRoot.querySelector(s);
      $("form").addEventListener("submit", (ev) => ev.preventDefault());
      $("#device").addEventListener("change", (ev) => this._set("device", ev.target.value));
      $("#name").addEventListener("input", (ev) => this._set("name", ev.target.value));
      for (const el of this.shadowRoot.querySelectorAll("[data-zone]")) el.addEventListener("input", () => this._setZone(Number(el.dataset.zone), el.value));
      for (const el of this.shadowRoot.querySelectorAll("[data-key]")) el.addEventListener("click", () => this._set(el.dataset.key, el.dataset.value === "full" || el.dataset.value === "auto" ? undefined : el.dataset.value));
      this._statusKey = this._optionKey = undefined;
    }
    const $ = (s) => this.shadowRoot.querySelector(s);
    const known = devices.has(c.device);
    const options = (known ? "" : `<option value="">${esc(this._devices && !devices.size ? t.noDevice : t.edPick)}</option>`) + [...devices.keys()].map((id) => `<option value="${esc(id)}">${esc(deviceName(this._hass, id))}</option>`).join("");
    if (options !== this._optionKey) { this._optionKey = options; $("#device").innerHTML = options; }
    $("#device").value = known ? c.device : "";
    for (const el of this.shadowRoot.querySelectorAll("[data-key]")) el.setAttribute("aria-pressed", String((c[el.dataset.key] ?? (el.dataset.key === "view" ? "full" : "auto")) === el.dataset.value));
    // Leave a field alone while someone types in it.
    const sync = (el, v) => { if (this.shadowRoot.activeElement !== el && el.value !== v) el.value = v; };
    sync($("#name"), c.name ?? "");
    $("#name").placeholder = known ? shortName(deviceName(this._hass, c.device)) : "";
    for (const el of this.shadowRoot.querySelectorAll("[data-zone]")) sync(el, c.zone_names?.[el.dataset.zone] ?? "");

    const status = known ? this._status(t, devices.get(c.device)) : "";
    if (status !== this._statusKey) {
      this._statusKey = status;
      $("#status").innerHTML = status;
      $("#status").hidden = !status;
      $(".enable")?.addEventListener("click", () => this._enable(devices.get(c.device)));
    }
  }

  _status(t, found) {
    const line = (ok, text, extra = "") => `<li class="${ok ? "" : "no"}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ok ? "M5 12.5l4.5 4.5L19 7.5" : "M12 6v8M12 18v.01"}"/></svg><span>${esc(text)}</span>${extra}</li>`;
    const on = (k) => found[k] && !found[k].disabled;
    const air = [on("co2"), on("voc"), on("nox"), on("roomTemp") || on("ownTemp"), on("roomHum") || on("ownHum")].filter(Boolean).length;
    const present = on("radarPresence") || on("presence");
    const positions = POSITIONS.map((k) => found[k]).filter(Boolean), off = positions.some((f) => f.disabled);
    const admin = this._hass.user?.is_admin;
    const button = off && admin ? `<button type="button" class="enable"${this._busy ? " disabled" : ""}>${this._busy ? t.enabling : t.enable}</button>` : "";
    const hints = [];
    if (off && !admin) hints.push(esc(t.adminOnly));
    if (this._error) hints.push(esc(fill(t.enableError, this._error)));
    if (!off && this._done === this._config.device) hints.push(esc(t.enabled));
    if (positions.length) hints.push(`${esc(t.recorder)} <a href="${RECORDER_URL}" target="_blank" rel="noreferrer">${t.how}</a>`);
    return `<ul>${line(air === 5, fill(t.found, air === 5 ? t.airValues : fill(t.airSome, air)))}${line(present, fill(present ? t.found : t.missing, t.presence))}${line(positions.length && !off, !positions.length ? t.posMissing : off ? t.posOff : t.posOn, button)}</ul>${hints.map((h) => `<p class="hint" style="margin-top:10px">${h}</p>`).join("")}`;
  }
}

/* ---------- Registration ---------- */

if (!customElements.get("sensery-card")) {
  customElements.define("sensery-card", SenseryCard);
  customElements.define("sensery-card-editor", SenseryCardEditor);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "sensery-card",
    name: "Sensery Card",
    description: TEXT[(document.documentElement.lang || navigator.language || "en").startsWith("de") ? "de" : "en"].cardDescription,
    preview: true,
    documentationURL: "https://github.com/mikehr03/sensery-card",
    // Home Assistant 2026.6 and later: offers the card when someone picks an entity of a Sensery.
    getEntitySuggestion: (hass, entityId) => {
      const device = hass.entities?.[entityId]?.device_id;
      if (!device || !quickDevices(hass).has(device)) return null;
      const t = TEXT[language(hass)], config = { type: "custom:sensery-card", device };
      return [{ label: t.full, config }, { label: t.compact, config: { ...config, view: "compact" } }];
    },
  });
  console.info(`%c sensery-card %c ${VERSION} `, "background:#22c5cf;color:#0b1f1d;font-weight:700", "background:#0b1f1d;color:#4ff0b8");
}
