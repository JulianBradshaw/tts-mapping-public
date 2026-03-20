Human space geometry:
- Local Area: ~400 light-years RADIUS sphere centered on Sol (Ch. 23 says "400 light-years centered on Sol"; this still has to be radius given Kepler-37 at 209 ly is not near the frontier)
- 800 ly diameter -> 14 day max transit -> max human FTL speed ~= 57.1 ly/day
- Validation: Kepler-37 at 209 ly -> 209 / 57.1 = 3.66 days
- Validation: Epsilon Eridani at 10.5 ly -> 10.5 / 57.1 = 0.18 days
- Core Worlds now anchored to real stars: Optatum = HIP 90813 (200.8 ly), Nova Terra = HIP 74106 (230.0 ly), Samsara = HIP 93002 (205.8 ly)
- The HIP set preserves the hard Optatum / Kepler-37 blink constraint but produces a stretched, not regular, Earth/Core tetrahedron
- Optatum now has direct SIMBAD coordinates: RA `18h31m30.064s`, Dec `+45d00m35.07s`, parallax `16.2458 mas`
- Alien blink drive range: up to 20 light-years per blink (Ch. 6 L1428) ~= 0.35 days at max human FTL equivalent
- Kepler-37 is "within blink distance of Optatum" (Ch. 6 L1423) -> hard constraint, now modeled as 17.8 ly
- Eurydome remains near Optatum and Earth-side of the Optatum / Kepler-37 cluster

Real star system identifications:
- Epsilon Eridani = New Athens (10.5 ly from Earth)
- Kepler-37 = Kepler-37 system (Apollo, Artemis, Orpheus)
- HIP 90813 / HD 171242 = Optatum
- HIP 74106 = Nova Terra
- HIP 93002 = Samsara

Known sectors:
- Human sectors are named after rivers; alien sectors are named after deserts
- Human space now uses 12 sectors, not 8: 6 upper-hemisphere sectors and 6 lower-hemisphere sectors, each spanning 60 deg of azimuth in the x-y projection
- Sector = hemisphere (`z > 0` or `z < 0`) + azimuth bin measured clockwise from +Y

Human sectors:
- Upper: Euphratic, Rhine, Mississippi, Indus, Yangtze, Huanghe
- Lower: Tigric, Mekong, Ganges, Amazon, Congo, Nile
- Canonical upper/lower pairings: Euphratic/Tigric, Rhine/Mekong, Mississippi/Amazon, Indus/Ganges, Yangtze/Congo, Huanghe/Nile

Sector anchors / intent:
- Euphratic - major warfront; Kepler-37, Optatum, Eurydome cluster
- Tigric - lower-front war sector; Samsara-facing pressure axis
- Rhine - Bismarck / X-25 corridor
- Ganges - Atlas / Aurora incursion route
- Amazon - New Athens direction sits just over this border because Epsilon Eridani fixes the endpoint there
- Nile - relatively serene; Nova Terra direction
- Yangtze - danger zone but mostly raids; New California / Yenisei direction
- Huanghe - Persepolis / Karun; contested frontier
- Mississippi - canon-confirmed quiet sector (Ch. 71)
- Mekong, Amazon, Congo - sparse sectors kept away from the Earth/Core/Kepler tetrahedral cluster

Alien fronts:
- Saharan - still the alien pressure axis aimed toward Samsara, but now best understood as a lower-front approach rather than a flat planar wedge
- Taklamakan - deep alien territory / pulsar facility direction

Other locations:
- Carthago - General Staff HQ station (not a sector)

Default ranges when unspecified:

Getting around Earth: 0-1 day via scramjet.
Getting around other planets: depends on access to starship / orbital transit.
Intra-system: 0-1 day.
Same-sector inter-system: 2-6 days.
Cross-sector (moderate): 5-8 days.
Cross-sector (far): 8-12 days.
Earth to any frontier: max ~7 days.
Frontier-to-frontier (edgeward, across sphere): 6-10 days.
Human-space diameter-scale upper bound: 14 days.

Sampled travel baselines:
| Route | Baseline | Rationale |
|-------|----------|-----------|
| Earth <-> Eurydome | 3 days | Explicit "half a week" range; still ~184 ly |
| Earth <-> Kepler-37 | 3.5 days | Real star distance anchor |
| Eurydome <-> Kepler-37 | 0.5 days | Same compact Optatum cluster |
| Earth <-> Adept Blue | 0.5 days | Intra-system (Sol asteroid belt) |
| Earth <-> Bismarck | 3 days | Settled colony baseline |
| Kepler-37 <-> Bismarck | 4 days | Revised geometry still lands just under 4 days |
| Earth <-> New California | 4 days | Settled colony baseline |
| Earth <-> Yenisei | 5 days | Further out, same broad backfield region |
| Earth <-> Persepolis | 6 days | Frontier baseline |
| Eurydome <-> San Giuseppe | 2 days | Both in Euphratic neighborhood |
| San Giuseppe <-> X-25 | 5.5-6 days | Longer under the revised 3D model; no explicit canon duration to preserve |
| X-25 <-> Earth | 6 days | Frontier-to-core baseline |
| Earth <-> Project Armstrong | 5 days | Deliberately remote facility |
| Persepolis <-> Sarnath | 6.5 days | Cross-sector settled/frontier route |
| Optatum <-> Nova Terra | 4.0 days | HIP-anchor geometry |
| Optatum <-> Samsara | 4.3-4.4 days | HIP-anchor geometry |
| Nova Terra <-> Samsara | 3.9-4 days | HIP-anchor geometry |
| Yenisei <-> local asteroid | ~0.5 days | Explicitly very close reinforcements |

Sampling rule:
Use deterministic route-seeded random sampling, not minimum selection.
First encounter of a route gets one sampled baseline duration from its range.
Reuse that same baseline for repeats unless explicit text overrides.

Consistency rule:
Route key is a canonicalized bidirectional pair unless the text explicitly implies asymmetric travel conditions.

Wormhole exception:
Going through a wormhole is nearly instant. For Thinker-space events and similar wormhole-heavy movement, explicit text matters much more than geometric baseline.

Override rule:
If chapter text gives a specific duration, explicit text wins.
