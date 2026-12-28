// Runs the card in a real browser with a simulated Home Assistant.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.join(__dirname, "..");
const source = fs.readFileSync(path.join(root, "dist/sensery-card.js"), "utf8");
let browser;
before(async () => { browser = await chromium.launch(); });
after(() => browser.close());

// The font is fixed so that widths are the same everywhere. It is slightly wider than the Roboto of Home Assistant.
/** A page with one Sensery ("dev1") and another ESPHome device ("dev2"). */
async function open(t, { language = "en", width = 380, positions = true, admin = true } = {}) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1200 }, timezoneId: "Europe/Berlin" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>:root{--ha-font-family-body:'Liberation Sans',Arial,sans-serif}</style><body style="margin:0"><div id="box" style="width:${width}px"></div>`);
  await page.evaluate(() => customElements.define("ha-card", class extends HTMLElement {}));
  await page.evaluate(({ language, positions, admin }) => {
    const values = {
      "sensor|CO2": [820, "ppm"], "sensor|CO2 Bewertung": ["Gut"], "sensor|VOC Index": [100], "sensor|VOC Bewertung": ["Gut"],
      "sensor|NOx Index": [1], "sensor|NOx Bewertung": ["Sehr gut"], "sensor|Raumtemperatur": [21.1, "°C"], "sensor|Temperatur": [24, "°C"],
      "sensor|Raumfeuchte": [52, "%"], "sensor|Luftfeuchtigkeit": [44, "%"], "sensor|Raumluft AQI": [83], "sensor|Luftqualität": ["Gut"],
      "binary_sensor|Lüften empfohlen": ["off"], "binary_sensor|Präsenz": ["on"], "binary_sensor|Anwesenheit": ["on"],
      "sensor|Erkannte Personen": [2], "sensor|Bewegte Personen": [0], "sensor|Statische Personen": [2],
      "sensor|Ziel 1 X": [-1000, "mm"], "sensor|Ziel 1 Y": [2000, "mm"], "sensor|Ziel 2 X": [1300, "mm"], "sensor|Ziel 2 Y": [3300, "mm"],
      "sensor|Ziel 3 X": [0, "mm"], "sensor|Ziel 3 Y": [0, "mm"],
    };
    const zones = { 1: [-1500, 1500, -500, 2500], 2: [0, 0, 0, 0], 3: [0, 0, 0, 0] };
    for (const [i, z] of Object.entries(zones)) ["X1", "Y1", "X2", "Y2"].forEach((a, k) => { values[`number|Zone ${i} ${a}`] = [z[k], "mm"]; });
    const isPosition = (name) => /^(Ziel|Zone) \d/.test(name);
    const T = (window.T = { calls: [], events: [], registry: [], states: {}, language, history: [] });
    let n = 0;
    for (const [key, [state, unit]] of Object.entries(values)) {
      const [domain, name] = key.split("|"), entity_id = `${domain}.entity_${n++}`; // the IDs tell nothing, as after renaming
      const disabled = !positions && isPosition(name);
      T.registry.push({ entity_id, original_name: name, name: null, device_id: "dev1", platform: "esphome", disabled_by: disabled ? "integration" : null });
      if (!disabled) T.states[entity_id] = { entity_id, state: String(state), attributes: unit ? { unit_of_measurement: unit } : {}, last_changed: new Date().toISOString() };
    }
    T.registry.push({ entity_id: "sensor.other", original_name: "CO2", name: null, device_id: "dev2", platform: "esphome", disabled_by: null });
    T.id = (name) => T.registry.find((e) => e.original_name === name && e.device_id === "dev1").entity_id;
    T.refresh = () => { T.entities = Object.fromEntries(T.registry.filter((e) => !e.disabled_by).map((e) => [e.entity_id, { entity_id: e.entity_id, name: e.original_name, device_id: e.device_id, platform: e.platform }])); };
    T.refresh();
    T.hass = () => ({
      states: { ...T.states }, entities: T.entities, devices: T.devices, themes: T.themes, language, locale: T.locale, user: { is_admin: admin },
      callWS: async (msg) => {
        T.calls.push(msg);
        if (msg.type === "config/entity_registry/list") return structuredClone(T.registry);
        if (msg.type === "config/entity_registry/update") { T.registry.find((e) => e.entity_id === msg.entity_id).disabled_by = msg.disabled_by; return {}; }
        if (msg.type === "history/history_during_period") return { [msg.entity_ids[0]]: T.history };
        throw new Error("unexpected " + msg.type);
      },
    });
    T.devices = { dev1: { name: "Sensery Living room" }, dev2: { name: "Washer" } };
    T.themes = { darkMode: true };
    T.locale = { language, time_format: "24" };
    T.set = (changes) => {
      for (const [name, state] of Object.entries(changes)) { const id = T.id(name); T.states[id] = { ...T.states[id], state: String(state), last_changed: new Date().toISOString() }; }
      T.el.hass = T.hass();
    };
    T.add = (tag, config) => {
      T.el = document.createElement(tag);
      T.el.setConfig(config);
      T.el.hass = T.hass();
      T.el.addEventListener("hass-more-info", (e) => T.events.push(e.detail));
      T.el.addEventListener("config-changed", (e) => { T.events.push(e.detail.config); });
      document.getElementById("box").replaceChildren(T.el);
    };
  }, { language, positions, admin });
  await page.addScriptTag({ content: source });
  return {
    page,
    card: async (config = {}) => { await page.evaluate((c) => T.add("sensery-card", { type: "custom:sensery-card", ...c }), config); await page.waitForTimeout(50); },
    editor: async (config = {}) => { await page.evaluate((c) => T.add("sensery-card-editor", { type: "custom:sensery-card", ...c }), config); await page.waitForTimeout(50); },
    set: async (changes) => { await page.evaluate((c) => T.set(c), changes); await page.waitForTimeout(50); },
    text: (name) => page.locator(`[data-f="${name}"]`).textContent(),
  };
}

test("finds the sensors by their firmware name and shows the readings", async (t) => {
  const p = await open(t);
  await p.card({ device: "dev1" });
  assert.equal(await p.text("title"), "Living room");
  assert.equal(await p.text("verdict"), "Air is good");
  assert.equal(await p.text("co2.value"), "820");
  assert.equal(await p.text("temp.value"), "21.1"); // the room value, not the built-in one
  assert.equal(await p.text("hum.value"), "52");
  assert.equal(await p.text("nox.note"), "Very good");
  assert.equal(await p.text("people"), "2 people");
});

test("without a device it takes the first Sensery", async (t) => {
  const p = await open(t);
  await p.card();
  assert.equal(await p.text("co2.value"), "820");
});

test("speaks German", async (t) => {
  const p = await open(t, { language: "de" });
  await p.card({ device: "dev1" });
  assert.equal(await p.text("verdict"), "Luft ist gut");
  assert.equal(await p.text("temp.value"), "21,1");
  assert.equal(await p.text("people"), "2 Personen");
});

test("bad air, a missing reading and an empty room", async (t) => {
  const p = await open(t);
  await p.card({ device: "dev1" });
  await p.set({ CO2: 3455, "CO2 Bewertung": "Sehr schlecht", Luftqualität: "Sehr schlecht", "Raumluft AQI": 0, "Lüften empfohlen": "on", "VOC Index": "unknown",
    "VOC Bewertung": "unknown", "Erkannte Personen": 0, Präsenz: "off", Anwesenheit: "off", "Ziel 1 X": 0, "Ziel 1 Y": 0, "Ziel 2 X": 0, "Ziel 2 Y": 0 });
  assert.equal(await p.text("verdict"), "Open a window");
  assert.equal(await p.text("co2.note"), "Very poor");
  assert.equal(await p.text("voc.value"), "–");
  assert.equal(await p.text("people"), "Nobody");
  assert.match(await p.text("caption"), /^Nobody in the room, since \d\d:\d\d$/);
});

test("says when the device is unavailable and recovers", async (t) => {
  const p = await open(t);
  await p.card({ device: "dev1" });
  await p.page.evaluate(() => { const all = {}; for (const e of T.registry) if (e.device_id === "dev1") all[e.original_name] = "unavailable"; T.set(all); });
  await p.page.waitForTimeout(50);
  assert.equal(await p.text("verdict"), "Unavailable");
  assert.match(await p.text("sub"), /^Unavailable since \d\d:\d\d$/);
  await p.set({ CO2: 700, "CO2 Bewertung": "Gut", Luftqualität: "Gut", "Lüften empfohlen": "off" });
  assert.equal(await p.text("verdict"), "Air is good");
});

test("shows people, zones and who moves", async (t) => {
  const p = await open(t);
  await p.card({ device: "dev1", view: "radar", zone_names: ["<b>Desk</b>"] });
  assert.equal(await p.page.locator(".zones rect").count(), 1); // zones without a size are not set up
  assert.equal(await p.page.locator(".zones text").textContent(), "<b>Desk</b>");
  assert.equal(await p.page.locator(".targets>g:not([hidden])").count(), 2);
  assert.equal(await p.text("caption"), "<b>Desk</b>: 1 · 2 still");
  await p.page.waitForTimeout(350);
  await p.set({ "Bewegte Personen": 1, "Ziel 2 X": 900, "Ziel 2 Y": 3000 });
  assert.equal(await p.text("caption"), "<b>Desk</b>: 1 · 1 moving · 1 still");
  assert.equal(await p.page.locator(".targets>g.moving").count(), 1);
});

test("a tap opens the history, in the air view the details", async (t) => {
  const p = await open(t);
  await p.page.evaluate(() => { const now = Date.now() / 1000; T.history = [...Array(48)].map((_, i) => ({ s: i === 20 ? "unavailable" : String(20 + i % 3), lu: now - (48 - i) * 1800 })); });
  await p.card({ device: "dev1" });
  await p.page.locator('[data-pick="temp"]').click();
  await p.page.waitForTimeout(50);
  assert.equal(await p.text("histTitle"), "Temperature, last 24 hours");
  assert.equal(await p.text("histInfo"), "20.0 to 22.0 °C");
  assert.equal((await p.page.locator(".curve").getAttribute("d")).match(/M/g).length, 2); // a gap while unavailable
  await p.card({ device: "dev1", view: "air" });
  await p.page.locator('[data-pick="temp"]').click();
  assert.deepEqual(await p.page.evaluate(() => [T.events.at(-1).entityId, T.id("Raumtemperatur")].every((v, _, a) => v === a[0])), true);
});

test("only redraws for its own entities", async (t) => {
  const p = await open(t);
  await p.card({ device: "dev1" });
  const redraws = await p.page.evaluate(() => {
    let n = 0; const update = T.el._update; T.el._update = function () { n++; update.call(this); };
    T.states["light.other"] = { state: "on", attributes: {} }; T.el.hass = T.hass(); const other = n;
    T.set({ CO2: 821 }); return [other, n];
  });
  assert.deepEqual(redraws, [0, 1]);
});

test("explains a wrong device and rejects wrong settings", async (t) => {
  const p = await open(t);
  await p.card({ device: "dev2" });
  assert.match(await p.text("title"), /not a Sensery/);
  for (const bad of [{ view: "big" }, { theme: "blue" }, { zone_names: "Desk" }]) {
    assert.equal(await p.page.evaluate((c) => { try { document.createElement("sensery-card").setConfig(c); return false; } catch { return true; } }, bad), true);
  }
});

test("nothing is cut off at common widths", async (t) => {
  for (const language of ["en", "de"]) for (const width of [240, 300, 340, 345, 360, 372, 400, 440, 500]) {
    const p = await open(t, { language, width });
    for (const view of ["full", "air", "radar", "compact"]) {
      await p.card({ device: "dev1", view });
      const cut = await p.page.evaluate(() => [...T.el.shadowRoot.querySelectorAll(".name,.num,.verdict,.big,.note")].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth).map((e) => e.textContent));
      assert.deepEqual(cut, [], `${language} ${width} ${view}`);
    }
  }
});

test("setup: lists only Senserys and writes the settings", async (t) => {
  const p = await open(t);
  await p.editor();
  assert.deepEqual(await p.page.locator("option").allTextContents(), ["Please select", "Sensery Living room"]);
  await p.page.locator("#device").selectOption("dev1");
  await p.page.locator('[data-value="compact"]').click();
  await p.page.locator("#name").fill("Office");
  await p.page.locator('[data-zone="1"]').fill("Sofa");
  assert.deepEqual(await p.page.evaluate(() => T.events.at(-1)), { type: "custom:sensery-card", device: "dev1", view: "compact", name: "Office", zone_names: ["", "Sofa", ""] });
  await p.page.locator('[data-value="full"]').click();
  await p.page.locator("#name").fill("");
  await p.page.locator('[data-zone="1"]').fill("");
  assert.deepEqual(await p.page.evaluate(() => T.events.at(-1)), { type: "custom:sensery-card", device: "dev1" });
});

test("setup: turns on the radar positions, for administrators only", async (t) => {
  const user = await open(t, { positions: false, admin: false });
  await user.editor({ device: "dev1" });
  assert.equal(await user.page.locator(".enable").count(), 0);
  const p = await open(t, { positions: false });
  await p.editor({ device: "dev1" });
  await p.page.locator(".enable").click();
  await p.page.waitForTimeout(100);
  const updates = await p.page.evaluate(() => T.calls.filter((c) => c.type === "config/entity_registry/update"));
  assert.equal(updates.length, 18); // 3 targets with X and Y, 3 zones with 4 corners
  assert.ok(updates.every((u) => u.disabled_by === null));
  assert.match(await p.page.locator("#status").textContent(), /positions and zones are turned on/);
});

test("offers itself for the entities of a Sensery", async (t) => {
  const p = await open(t);
  const result = await p.page.evaluate(() => {
    const { getEntitySuggestion } = window.customCards.find((c) => c.type === "sensery-card");
    return [getEntitySuggestion(T.hass(), T.id("CO2"))?.map((s) => s.config), getEntitySuggestion(T.hass(), "sensor.other")];
  });
  assert.deepEqual(result, [[{ type: "custom:sensery-card", device: "dev1" }, { type: "custom:sensery-card", device: "dev1", view: "compact" }], null]);
});

test("version and changelog match", () => {
  const version = /VERSION = "([^"]+)"/.exec(source)[1];
  assert.match(fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8"), new RegExp(`^## ${version.replaceAll(".", "\\.")} `, "m"));
});
