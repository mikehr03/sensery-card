<div align="center">

<img src="docs/assets/banner.webp" alt="Sensery Card by Mike Ehrenberg: air quality and live radar for Home Assistant" width="100%">

**A Home Assistant card for [Sensery](https://github.com/mikehr03/sensery): is the air good, and who is in the room?**
**Runs locally, no cloud.**

[![CI](https://github.com/mikehr03/sensery-card/actions/workflows/ci.yml/badge.svg)](https://github.com/mikehr03/sensery-card/actions/workflows/ci.yml)
[![HACS](https://img.shields.io/badge/HACS-custom-14b8a6)](https://hacs.xyz)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[Installation](#-installation) · [Settings](#%EF%B8%8F-settings) · [Recorder](#recorder) · [Changelog](CHANGELOG.md) · [Deutsch ↓](#-deutsch)

</div>

---

![The card in dark and light, with radar, history, and the radar and compact views](docs/assets/card-en.webp)

*Sample readings.*

## ✨ Features

- **Air at a glance:** a verdict in plain words, CO₂, temperature, humidity, VOC and NOx with their good range. The cube glows in the same color as the light ring of your device.
- **Live radar:** up to 3 people, who is moving, and your zones with names.
- **History:** tap a reading to see its last 24 hours.
- **Setup without YAML:** pick your device, the card finds its sensors itself, even if you renamed them.
- **Four views:** full, air, radar and compact. Dark, light or matching your Home Assistant.
- **English and German**, following the language of your Home Assistant profile.

## 🚀 Installation

You need a [Sensery](https://github.com/mikehr03/sensery) that is already in Home Assistant through ESPHome.

**With HACS**

1. Open HACS, then the menu in the top right corner, then *Custom repositories*.
2. Add `https://github.com/mikehr03/sensery-card` with the type *Dashboard*.
3. Search for *Sensery Card*, download it and reload the browser.

**By hand**

1. Copy [`dist/sensery-card.js`](dist/sensery-card.js) to `config/www/`.
2. Under *Settings → Dashboards → Resources*, add `/local/sensery-card.js` as a *JavaScript module*.

**Add the card**

1. Edit your dashboard, add a card and search for *Sensery*.
2. Pick your device.
3. Select *Turn on* next to the radar positions. They are off by default in Home Assistant. It reloads the device after about 30 seconds, then people and zones appear. Only administrators can do this.
4. Exclude the positions from the [recorder](#recorder).

![The settings of the card with a live preview](docs/assets/editor-en.webp)

## ⚙️ Settings

Everything can be set in the visual editor. In YAML:

```yaml
type: custom:sensery-card
device: 0123456789abcdef0123456789abcdef
view: full
zone_names:
  - Desk
  - Sofa
```

| Setting | Values | Default |
|---|---|---|
| `device` | device ID of your Sensery | the first Sensery found |
| `view` | `full`, `air`, `radar`, `compact` | `full` |
| `theme` | `auto`, `dark`, `light` | `auto`, follows Home Assistant |
| `name` | title of the card | name of the device |
| `zone_names` | list of up to 3 names | Zone 1 to 3 |

You draw the zones themselves in the web interface of your Sensery.

<a id="recorder"></a>

## 💾 Recorder

The radar positions change up to once per second. Home Assistant stores every change, which makes the
database grow quickly. The card does not need these stored values. Add this to your `configuration.yaml` and restart Home
Assistant:

```yaml
recorder:
  exclude:
    entity_globs:
      - sensor.*_ziel_?_*
```

If you already have a `recorder:` section, add the line there. If you renamed the entity IDs, use yours.

## ❓ Good to know

- **Only one person shows up?** Turn on the switch *LD2450 Mehrzielerkennung* of your device.
- **The card does not show up after an update?** Reload the browser without its cache. In the app: *Settings → Companion app → Debugging → Reset frontend cache*.
- **Ratings and good ranges** come from the Sensery firmware for CO₂, VOC and NOx. Temperature counts as pleasant from 19 to 23 °C and humidity as good from 40 to 60 %.

## 🛠️ Development

The card is a single file without a build step or dependencies. The tests run it in Chromium with a simulated Home Assistant:

```bash
npm install
npx playwright install chromium
npm test
```

---

## 🇩🇪 Deutsch

**Eine Home-Assistant-Karte für [Sensery](https://github.com/mikehr03/sensery): Ist die Luft gut, und wer ist im Raum?**

![Die Karte in Dunkel und Hell, mit Radar, Verlauf sowie Radar- und Kompaktansicht](docs/assets/card-de.webp)

*Beispielwerte.*

- **Luft auf einen Blick:** ein klares Urteil, CO₂, Temperatur, Feuchte, VOC und NOx mit ihrem guten Bereich. Der Würfel leuchtet in der Farbe des Lichtrings.
- **Live-Radar:** bis zu 3 Personen, wer sich bewegt, und deine Zonen mit Namen.
- **Verlauf:** Tippe auf einen Wert und sieh die letzten 24 Stunden.
- **Einrichtung ohne YAML:** Gerät wählen, die Karte findet die Sensoren selbst, auch wenn du sie umbenannt hast.
- **Vier Ansichten:** Voll, Luft, Radar und Kompakt. Dunkel, hell oder passend zu Home Assistant.

**Installation mit HACS**

1. HACS öffnen, oben rechts im Menü *Benutzerdefinierte Repositories* wählen.
2. `https://github.com/mikehr03/sensery-card` mit dem Typ *Dashboard* hinzufügen.
3. *Sensery Card* suchen, herunterladen und den Browser neu laden.

**Karte hinzufügen**

1. Dashboard bearbeiten, Karte hinzufügen und nach *Sensery* suchen.
2. Gerät wählen.
3. Bei den Radar-Positionen auf *Einschalten* tippen. Sie sind in Home Assistant ab Werk aus. Es lädt das Gerät nach etwa 30 Sekunden neu, dann erscheinen Personen und Zonen. Das können nur Administratoren.
4. Die Positionen im Recorder ausschließen, siehe unten.

![Die Einstellungen der Karte mit Live-Vorschau](docs/assets/editor-de.webp)

Alle Einstellungen gibt es im Editor. Die YAML-Namen stehen [oben in der Tabelle](#%EF%B8%8F-settings). Die Zonen selbst
zeichnest du in der Weboberfläche deines Sensery.

**Recorder:** Die Radar-Positionen ändern sich bis zu einmal pro Sekunde, und Home Assistant speichert jede
Änderung. Damit die Datenbank nicht unnötig wächst, kommt das in die `configuration.yaml`, danach Home
Assistant neu starten:

```yaml
recorder:
  exclude:
    entity_globs:
      - sensor.*_ziel_?_*
```

Gibt es dort schon einen Abschnitt `recorder:`, ergänze ihn nur. Hast du die Entitäts-IDs umbenannt, nimm deine.

**Es erscheint nur eine Person?** Schalte am Gerät *LD2450 Mehrzielerkennung* ein.

---

<div align="center">

<img src="docs/assets/me-logo.png" width="40" alt="ME"><br>
<sub>Made by <b>Mike Ehrenberg</b> · <a href="https://github.com/mikehr03">github.com/mikehr03</a> · <a href="LICENSE">MIT License</a></sub>

</div>
