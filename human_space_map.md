# Human Space Map - To the Stars

## Overview

Human-controlled space is a sphere of approximately **400 light-year radius** centered on **Sol**. At the working **max human FTL** baseline of **57.1 ly/day**, crossing the full 800 ly diameter takes about 14 days.

This file now treats the real-star anchor set as authoritative for the Core Worlds:

- **Optatum** = `HIP 90813`
- **Nova Terra** = `HIP 74106`
- **Samsara** = `HIP 93002`
- **Kepler-37** remains the canon Euphratic anchor

The 3D table below is the authoritative model. [human_space_projection.svg](/d:/Libraries/Documents/tts-timeline-mapping/Map/human_space_projection.svg) is a simplified top-down `x/y` projection for quick reference only; it omits `z` and is not source of truth.

**Coordinate system:** Origin at Sol. `+Y` is rotated so the Kepler-37 line of sight projects straight "forward" into the Euphratic front. `+X` is clockwise from that when viewed from above the galactic plane. `+Z` is the upper hemisphere of human space. All coordinates are in light-years.

The map now distinguishes between two different reference planes:

- the **Human Strategic Sector Plane**, which is the sector/equatorial plane used for human directional geography and river-sector layout
- the **Galactic Plane**, which is an astronomical background reference and does **not** define the human sectors

## Core Verdict

Using the HIP anchors does **not** break the main travel logic, but it does change the geometry:

- **Hard pass:** `Optatum <-> Kepler-37 = 17.8 ly`, so Optatum remains within alien blink range.
- **Soft pass:** the Core Worlds still form a usable Earth-plus-three-world tetrahedral network.
- **Soft failure:** the tetrahedron is **not** close to regular. Earth-to-Core distances are `200.8`, `230.0`, and `205.8` ly, so Nova Terra sits noticeably farther out than the other two.
- **Net effect:** the new set is better treated as a **stretched tetrahedron** than an almost-regular one. It is logically workable, but less "clean" than the original hand-tuned prose summary implied.

Optatum now uses the actual SIMBAD catalog solution for `HIP 90813` rather than an inferred best-fit placement:

1. ICRS coordinates: `18h31m30.064s`, `+45d00m35.07s`
2. Parallax: `16.2458 mas` -> `61.55 pc` -> `200.76 ly`
3. Rotated map-frame coordinates: `(-15.3, 141.1, 142.0)` ly

With the actual catalog position, `Optatum <-> Kepler-37` still lands at `17.8 ly`, but the Core World edges become roughly `223-248 ly`, so the anchor set should be documented as "roughly equidistant" only in a loose story sense.

## Sector Layout

Human space now uses a **12-sector bipolar model**:

- 6 sectors in the **upper hemisphere** (`z > 0`)
- 6 sectors in the **lower hemisphere** (`z < 0`)
- each sector spans **60 deg** of azimuth in the `x-y` projection
- azimuth is measured **clockwise from +Y**
- the sector grid is defined in the **Human Strategic Sector Plane**, not in the galactic plane

This keeps the old river naming scheme while making the map explicitly 3D. `Mississippi Sector` is included as canon because it is named in Chapter 71. The canonical upper/lower pairings are `Euphratic/Tigric`, `Rhine/Mekong`, `Mississippi/Amazon`, `Indus/Ganges`, `Yangtze/Congo`, and `Huanghe/Nile`.

| Sector | Hemisphere | Azimuth Bin | Status / Role |
|--------|------------|-------------|---------------|
| **Euphratic** | Upper | 330-30 deg | Main warfront; Optatum cluster; Kepler-37 salient |
| **Rhine** | Upper | 30-90 deg | Bismarck / X-25 corridor; quieter than the main fronts by 2460 |
| **Mississippi** | Upper | 90-150 deg | Canon-confirmed quiet upper-interior sector; paired with Amazon |
| **Indus** | Upper | 150-210 deg | Settled upper-back sector; Sarnath direction; paired with Ganges |
| **Yangtze** | Upper | 210-270 deg | Raid-prone but not continuously overrun; New California / Yenisei direction |
| **Huanghe** | Upper | 270-330 deg | Contested upper frontier; Persepolis direction |
| **Tigric** | Lower | 330-30 deg | Lower-front war sector; Samsara-facing pressure axis |
| **Mekong** | Lower | 30-90 deg | Sparse lower-front flank |
| **Ganges** | Lower | 150-210 deg | Atlas / Aurora incursion route; paired with Indus |
| **Amazon** | Lower | 90-150 deg | Sparse lower-interior sector; New Athens lies just over this border; paired with Mississippi |
| **Congo** | Lower | 210-270 deg | Sparse lower anti-front sector |
| **Nile** | Lower | 270-330 deg | Relatively serene safe interior; Nova Terra direction |

Alien "sectors" remain external directional fronts rather than part of the 12 human sectors. The Saharan front still points toward Samsara's general approach vector, but under the new 3D model it is better understood as a **lower-front** threat axis rather than a flat 2D northeast wedge.

## System Coordinate Table

| System | x (ly) | y (ly) | z (ly) | Dist (ly) | Travel (days) | Hemisphere | Sector | Notes |
|--------|--------|--------|--------|-----------|---------------|------------|--------|-------|
| **Sol** | 0.0 | 0.0 | 0.0 | 0.0 | -- | Core plane | Core | Earth / origin |
| **Adept Blue** | 0.0 | 0.0 | 0.0 | ~0 | 0.5 | Core plane | Sol system | Gravitonics lab |
| **Carthago** | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | Core plane | Earth orbit | General Staff HQ |
| **New Athens** | 8.0 | -6.5 | -1.7 | 10.5 | 0.2 | Core plane | Core (Amazon dir.) | Epsilon Eridani |
| **Sarnath** | 33.0 | -60.0 | 139.0 | 155.0 | 2.7 | Upper | Indus | Zhou vacation compound |
| **Bismarck** | 159.0 | 29.1 | 52.1 | 170.0 | 3.0 | Upper | Rhine | Erwynmark's Neumalchin |
| **Atlas** | 44.0 | -164.3 | -62.0 | 181.0 | 3.2 | Lower | Ganges | Conquered one week after Aurora |
| **Eurydome** | -11.6 | 135.8 | 124.0 | 184.0 | 3.2 | Upper | Euphratic | Earth-side local world near Optatum |
| **Optatum** | -15.3 | 141.1 | 142.0 | 200.8 | 3.5 | Upper | Euphratic | `HIP 90813`; SIMBAD ICRS position rotated into map frame |
| **Samsara** | 0.4 | 178.2 | -103.0 | 205.8 | 3.6 | Lower | Tigric | `HIP 93002`; lower-front Core World |
| **Kepler-37** | 0.0 | 149.0 | 146.5 | 209.0 | 3.7 | Upper | Euphratic | Apollo, Artemis, Orpheus |
| **Nova Terra** | -192.6 | 125.7 | -3.9 | 230.0 | 4.0 | Lower | Nile | `HIP 74106`; safe interior Core World |
| **New California** | -226.0 | -5.0 | 39.0 | 229.0 | 4.0 | Upper | Yangtze | Settled colony |
| **San Giuseppe** | 75.0 | 215.5 | 113.1 | 255.0 | 4.5 | Upper | Euphratic | Near warfront |
| **Yenisei** | -280.0 | -40.4 | 37.3 | 285.0 | 5.0 | Upper | Yangtze | Nearby asteroid base |
| **Proj Armstrong** | -75.0 | 248.9 | 121.4 | 287.0 | 5.0 | Upper | Euphratic / Huanghe edge | Wormhole facility |
| **Penglai** | -38.0 | 256.4 | 129.6 | 290.0 | 5.1 | Upper | Euphratic | Retaken colony |
| **Aurora** | 77.5 | -289.1 | -139.0 | 330.0 | 5.8 | Lower | Ganges | First colony conquered |
| **X-25** | 332.0 | 21.6 | 77.0 | 342.0 | 6.0 | Upper | Rhine | Ordo Illustrata signal |
| **Persepolis** | -185.0 | 237.5 | 162.0 | 342.0 | 6.0 | Upper | Huanghe | Karun system, Medes |

## Verified Distance Checks

| Route | 3D Distance (ly) | Time (days) | Baseline | Source / Logic | Match |
|-------|------------------|-------------|----------|----------------|-------|
| Earth <-> Kepler-37 | 209.0 | 3.66 | 3.5 | Real star distance | ~yes |
| Earth <-> Eurydome | 184.0 | 3.22 | 3.0 to 3.5 | Ch. 34 "half a week" | yes |
| Earth <-> Bismarck | 170.0 | 2.98 | 3.0 | Sampled baseline | yes |
| Earth <-> New California | 229.0 | 4.01 | 4.0 | Sampled baseline | yes |
| Earth <-> Yenisei | 285.0 | 4.99 | 5.0 | Sampled baseline | yes |
| Earth <-> X-25 | 342.0 | 5.99 | 6.0 | Sampled baseline | yes |
| Earth <-> Persepolis | 342.0 | 5.99 | 6.0 | Sampled baseline | yes |
| Earth <-> Proj Armstrong | 287.0 | 5.03 | 5.0 | Sampled baseline | yes |
| Kepler-37 <-> Optatum | 17.8 | 0.31 | <=0.35 | Ch. 6 blink-distance hard constraint | yes |
| Optatum <-> Eurydome | 19.1 | 0.33 | <=0.35 | Within alien blink range (20 ly) | yes |
| Kepler-37 <-> Eurydome | 28.5 | 0.50 | ~0.5 | Earth-side / frontier-side Optatum cluster | yes |
| Kepler-37 <-> Bismarck | 220.3 | 3.86 | 4.0 | Sampled baseline | ~yes |
| Eurydome <-> San Giuseppe | 118.2 | 2.07 | 2.0 | Euphratic neighborhood | yes |
| Optatum <-> Nova Terra | 230.2 | 4.03 | ~4.0 | HIP-anchor geometry | yes |
| Optatum <-> Samsara | 248.3 | 4.35 | ~4.3 to 4.4 | HIP-anchor geometry | yes |
| Samsara <-> Nova Terra | 223.2 | 3.91 | ~3.9 to 4.0 | HIP-anchor geometry | yes |

## Geometry Notes

1. **The HIP set produces a stretched tetrahedron.** The six Earth/Core/Core edges are `200.8`, `205.8`, `223.2`, `230.0`, `230.2`, and `248.3` ly. That is workable for Chapter 23's "roughly equidistant" language, but only if interpreted loosely.

2. **Optatum remains tied tightly to Kepler-37.** The revised geometry preserves the most important explicit war-logistics fact in the setting: Optatum is still within alien blink range of Kepler-37.

3. **The Optatum cluster remains coherent.** Eurydome, Optatum, and Kepler-37 still form a compact Euphratic cluster, now spread across roughly 29 ly instead of the older hand-tuned 26 ly. Eurydome sits 19.1 ly from Optatum, within the 20 ly alien blink range.

4. **Samsara moves into the lower-front hemisphere.** This is the biggest conceptual change. The Samsara offensive still works, but the threat axis is now a 3D lower-front approach rather than a flat map diagonal.

5. **Nova Terra remains the safe Core World, but farther out.** At `230 ly`, Nova Terra is no longer a neat peer of the other two Core Worlds in Earth-distance terms. This does not break travel times, but it should be acknowledged directly in prose.

6. **All systems now share a single rotated coordinate frame.** The HIP anchors define the frame orientation (equatorial rotation aligning Kepler-37 with +Y). Non-anchor systems have been rotated into this frame to preserve distances and sector assignments.

7. **Sector assignment is now explicitly 3D.** A sector is determined by hemisphere plus azimuth bin, not by flattening all of human space into a single 360-degree ring.

## Incursion Overlay

| ID | Name | Kind | Period | Route / Anchors | Notes |
|----|------|------|--------|-----------------|-------|
| `ganges-incursion` | Ganges Knife | major-offensive | ~2440 | Aurora -> Atlas -> New Athens | Rapid lower-hemisphere thrust stopped at New Athens |
| `euphratic-front` | Euphratic Incursion | major-front | 2440-2460 | Kepler-37 salient / Optatum cluster | Main warfront pressing through the Euphratic approach |
| `saharan-offensive` | Saharan Offensive | human-counteroffensive | mid-war | Samsara -> outer lower-front | Human counterattack launched in response to the Tigric Attack |
| `tigric-attack` | Tigric Attack | alien-offensive | mid-war | Secondary lower-front axis -> Samsara | Nearby parallel attack line on the other side of the Saharan push |
| `rhine-probe` | Rhine Probe | probe | early war | Outer Rhine -> Bismarck | Reached Bismarck with weak support |
| `huanghe-probing` | Huanghe Probing | probe | ongoing | Outer Huanghe -> Persepolis | Contested frontier pressure near Persepolis |
| `yangtze-raids` | Yangtze Raids | raid | sporadic | Outer Yangtze -> New California | Occasional long-distance incursions rather than sustained conquest |

## Real Star Identifications

| Story System | Real Star Candidate | Distance (ly) | Spectral | Status | Notes |
|-------------|---------------------|---------------|----------|--------|-------|
| New Athens | **Epsilon Eridani** | 10.5 | K2V | Confirmed (canon) | Earliest nearby colony |
| Kepler-37 | **Kepler-37** | 209.0 | G8V | Confirmed (canon) | Euphratic anchor |
| Optatum | **HIP 90813 / HD 171242** | 200.8 | G2 | Selected | SIMBAD ICRS `18h31m30.064s`, `+45d00m35.07s`; parallax `16.2458 mas` |
| Nova Terra | **HIP 74106** | 230.0 | G5V | Selected | `1.004 Lsun`; safe Nile Core World |
| Samsara | **HIP 93002** | 205.8 | G3/5V | Selected | `0.906 Lsun`; lower-front Core World |
| Bismarck | HD 79498 | 160.0 | G5V | Candidate | Still a good Rhine-direction match |

*Implementation note: the Core World rewrite is driven by the selected HIP anchors and canon travel constraints, not by exoplanet filtering. The flat projection SVG is intentionally non-authoritative and exists only as a quick-look reference.*
