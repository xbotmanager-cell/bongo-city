# BONGO CITY 1.2 — where the real 3D models came from

Downloaded directly on **2026-12-21** at Lupin's request ("really 3D
models, not AI coded — download directly yourself"). Every model that
ships is **CC0 1.0 (public domain)**: free for commercial use, no
attribution required, free to modify and redistribute inside the game
and its Android APK. Nothing unlicensed, no Mixamo, no non-CC0
Sketchfab, and no CC-BY model was used even where one would have been
prettier (that's why there's no downloaded prop plane).

## Kenney — the bulk of the world

Creator: Kenney (https://kenney.nl). Licence verified on Kenney's own
pack pages, e.g. https://kenney.nl/assets/mini-characters-1 shows
"Mini Characters — CC0 License". Kenney's own download button isn't
scriptable, so the GLB files themselves were fetched from a public
mirror catalog of the same Kenney packs,
https://hidencod.github.io/tge-assets/catalog.json, which names
Kenney as author, CC0-1.0 as the licence, and links each pack's
original kenney.nl page. Same files, same licence; only the pipe
differed.

| Pack | Original page | What it became in BONGO CITY |
|---|---|---|
| Mini Characters | https://kenney.nl/assets/mini-characters-1 | All people: Baraka, the named cast, crowds, police, drivers, interior families |
| Car Kit | https://kenney.nl/assets/car-kit | Sedans, taxis, SUVs, sports/race, hatch, pickup, daladala van, delivery lori, police, ambulance, fire truck, garbage truck, tractor |
| City Kit (Commercial) | https://kenney.nl/assets/city-kit-commercial | Shops, low blocks, mid-rise skyscrapers |
| City Kit (Suburban) | https://kenney.nl/assets/city-kit-suburban | Houses |
| City Kit (Roads) | https://kenney.nl/assets/city-kit-roads | Curved street lights, dumpsters, construction cones |
| Nature Kit | https://kenney.nl/assets/nature-kit | Palms, shade trees, acacia-like plateau trees, bushes, coast rocks |
| Watercraft Kit | https://kenney.nl/assets/watercraft-kit | Dhow (sail), fishing boat, speedboat, rowing boats, cargo ship, large ship |
| Cube Pets | https://kenney.nl/assets/cube-pets | Giraffe, elephant, lion, gazelle (deer), buffalo (recoloured cow), monkeys, dog, cat |
| Furniture Kit | https://kenney.nl/assets/furniture-kit | Sofas, beds, chairs, fridge, potted plants |
| Food Kit | https://kenney.nl/assets/food-kit | The bowl of supu and cup of chai Baraka eats |
| Blaster Kit | https://kenney.nl/assets/blaster-kit | Only the grenade; the toy blasters were rejected for real guns below |

## Quaternius via Poly Pizza — guns and the zebra

Creator: Quaternius. Each model's own Poly Pizza page states CC0 1.0,
and that was checked per model at download time, not assumed from the
pack name.

- Ultimate Guns Pack bundle: https://poly.pizza/bundle/Ultimate-Guns-Pack-cpgUfI4t2F
  - Pistol https://poly.pizza/m/52kQzphmeF · Revolver https://poly.pizza/m/9C26wSpMS0
  - Submachine Gun https://poly.pizza/m/7ehatxr7FY · Shotgun https://poly.pizza/m/DcNE0HVdW8
  - Assault Rifle https://poly.pizza/m/fpLucho45C · Assault Rifle (carbine) https://poly.pizza/m/K2lXTYFSLC
  - Bullpup (LMG) https://poly.pizza/m/iKAlIbHUFD · Sniper Rifle https://poly.pizza/m/ASOMZIErq3
- Zebra (animated: idle/walk/run): https://poly.pizza/m/iclPBR6SBZ

## Individual CC0 models via Poly Pizza

- Helicopter by kazuma, CC0 1.0 on its page: https://poly.pizza/m/EQJ2MECUbx
  (Kipepeo; the game keeps its own spinning rotor and rescue livery,
  because the file's rotor is moulded still)
- Cartoony Purple Motorcycle by AliceCassie, CC0 1.0 on its page:
  https://poly.pizza/m/j20srJUjpB (repainted into boda boda colours)

## Inspected but NOT shipped

- Quaternius Ultimate Modular Men (https://poly.pizza/bundle/Ultimate-Modular-Men-Pack-ZiH8muWqwQ):
  faceted bodies, small heads, simple faces — a worse match for Lupin's
  big-head references than Mini Characters.
- KayKit Adventurers: CC0 and chibi, but medieval clothes don't belong
  in Kariakoo.
- Kenney blasters, traffic light, fox/parrot and a few spare
  furniture pieces: downloaded, then cut rather than shipped as dead
  weight. The traffic lights in game cycle for real, which the static
  model couldn't do. (The train kit came back later the same day when
  Lupin ordered a drivable SGR — see the update below.)

## What stayed hand-built, and why

- **Bajaj** — no CC0 auto-rickshaw exists in any source checked
  (Poly Pizza's rickshaw results are CC-BY taxis). Faking it with a van
  would lose the city.
- **Towers above ~36m** — painted facades show thirty lit floors; a
  stretched low-poly block can't. Everything up to mid-rise is real.
- **Ferry MV Bongoyo, hippo, ostrich, panga, rungu, forklift, sea
  creatures, market stalls and signage** — functional decks, missing
  species, or Tanzanian things no pack ships.

## Size and runtime

131 GLB files, about 14.5 MB total (final count; see update below), bundled as local assets. No network
at runtime, and the Capacitor Android export carries them unchanged.
Unused animation clips were stripped and buffers repacked before the
files went in. People are two draw calls and roughly 800 triangles
each, replacing thirty-odd code meshes, so the real models made the
game cheaper to draw, not heavier. The 1.1 distance culling and the
all-modes FPS governor still protect smoothness on the Infinix.

## Update — same day, the expansion Lupin ordered next

Lupin then asked for real models for *everything* plus usable trains,
buses, bicycles, skateboards and aeroplanes, a long extra model list,
a modern UI/map, and finally a Tanzania-shaped country with every
region. Added, all still CC0 1.0, verified on the source page:

- **Kenney Train Kit + Mini Skate** (same mirror/catalog as above):
  the SGR-style train (bullet nose + two city cars) on a real rail
  line Dar–Kibaha–Morogoro–Dodoma, track instanced from the kit's
  rail piece, and the rideable skateboard.
- **Quaternius Public Transport** — https://quaternius.com/packs/publictransport.html
  (CC0, linked from the pack page): Bicycle, SquareFrameBicycle
  (mountain bike), Bus and SchoolBus, downloaded as OBJ and converted
  to GLB locally; the grey OBJ materials were repainted by material
  name during conversion. These are the drivable city/school buses
  (also passenger-rideable) and the two rideable bicycles.
- **Mint CC0 aeroplanes** — model pages state CC0:
  https://mint.gg/free-3d-models/commercial-passenger-airliner
  (the big BONGO AIR passenger plane, TZS 240,000,000) and the
  low-poly cartoon airplane (Pwani Cub). Both files' embedded
  textures were downscaled to 384px JPEG to keep the app lean
  (~0.7–0.8 MB each after).
- **27 more Kenney models** from the same mirror catalog: Furniture
  Kit bench/trashcan/speaker, City Kit Roads construction barrier,
  Fantasy Town Kit fountain/cart, Nature Kit tent/flowers/mushrooms/
  clay pot/obelisk, Platformer Kit flowers, City Kit Industrial
  solar panels/windmill/tank, Factory Kit crane, Car Kit
  tractor-shovel (the roadworks loader), Racing Kit billboard,
  Space Kit satellite dish (telecom), Mini Shop shopping cart/basket,
  Survival Kit hammer/shovel/pickaxe/workbench, Cube Pets pig
  (farm animals with the cow). Placed as boulevard benches and bins,
  Garden Square fountain, Kariakoo market carts, a roadworks crew,
  port crane, beach festival tents/speakers, highway billboard,
  Kibaha solar farm, Dodoma wind turbines, Morogoro telecom dish and
  Bibi Tatu's farm.
- **Every Tanzanian region** now has a town built from the same real
  house/shop models, market carts, benches, trees by biome and
  animated people: Tanga, Moshi (Kilimanjaro), Babati (Manyara),
  Singida, Tabora, Shinyanga, Bariadi (Simiyu), Geita, Bukoba
  (Kagera), Musoma (Mara), Kigoma, Mpanda (Katavi), Sumbawanga
  (Rukwa), Vwawa (Songwe), Mbeya, Njombe, Iringa, Songea (Ruvuma),
  Lindi, Mtwara, Mji Mkongwe (Zanzibar) and Chake Chake (Pemba),
  joined by drivable roads, with regional delivery jobs and a
  TZS 12,000 intercity bus fast-travel from the map. The world map
  landmass is drawn in Tanzania's real outline with regions in their
  true relative positions.

Still deferred honestly (no CC0 model found in the sources checked,
or performance): excavator, cement mixer, road roller, mobile-crane
vehicle, ATV quad, goat, donkey, crocodile, chimpanzee, flamingo,
owl, snake, playground set, basketball hoop, phone booth, bus
shelter, and the bajaj (still hand-built). Hippo and ostrich remain
hand-built; the ferry MV Bongoyo and towers above ~36m keep their
functional geometry.

Final count: **131 GLB files, about 14.5 MB**, all local, no runtime
network, Capacitor export unchanged. Two downloaded-but-unused train
variants were removed rather than shipped as dead weight.

## Update — hybrid people (2026-12-21, Lupin's choice)

Lupin looked at the Kenney big-head people and asked for tall, real
people with proper faces, hybrid style, plus more smoothness. The
twelve Kenney Mini Characters are **removed**. People are now:

### Main cast — Microsoft Rocketbox (MIT)

Realistic human avatars from Microsoft's Rocketbox library,
https://github.com/microsoft/Microsoft-Rocketbox , via the
Three.js-friendly conversion https://github.com/ch-bas/rocketbox-threejs
(v0.2.0, conversion code also MIT). The four playable lives use the
mid LOD, the rest of the named cast and the outfit bodies the low LOD;
textures were compressed (768px/512px WebP, no roughness maps), the
67 facial blendshapes were trimmed to the 14 the game drives
(blinking, jaw/visemes for speech, smile, frown, brows, wide eyes),
and skin-hued pixels were graded toward Tanzanian skin tones.
27 files (`cast-*.glb`), about 5.9 MB. Changing outfit swaps only the
body — the character keeps their own head and face.

MIT notice, kept as the licence requires:

> MIT License
>
> Copyright (c) 2020 Microsoft
>
> Permission is hereby granted, free of charge, to any person obtaining
> a copy of this software and associated documentation files (the
> "Software"), to deal in the Software without restriction, including
> without limitation the rights to use, copy, modify, merge, publish,
> distribute, sublicense, and/or sell copies of the Software, and to
> permit persons to whom the Software is furnished to do so, subject to
> the following conditions:
>
> The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
> EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
> MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
> NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
> LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN
> ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
> CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

### Crowds — Quaternius Universal Base Characters + Animation Library (CC0)

- Universal Base Characters, https://quaternius.com/packs/universalbasecharacters.html
  — CC0 1.0. Honest limitation: the free **Standard** edition only
  contains the Superhero man and woman and a subset of the
  hairstyles (buzzed, parted, long, buns, beard, brows); the Regular
  and Teen bodies and all 20 hairstyles are in the paid Source
  edition, which was not used. The bodies were simplified from ~12.7k
  to ~6k triangles and the skin graded darker. They ship in
  underwear, so clothing is generated at runtime from the body mesh:
  kanga wraps and headwraps, kanzu and kofia, hijab and abaya,
  football kits, khaki polisi uniforms, hi-vis, dresses, jeans.
- Universal Animation Library and Library 2 (Standard), CC0 1.0 —
  45 clips shipped as `p-anims.glb` (walk/jog/sprint, sit, drive,
  dance, aim/shoot/reload, punches, swim, phone, carry, work…),
  retargeted at runtime onto all four skeletons. The free Standard
  packs were downloaded from a GitHub mirror that carries them
  verbatim with their CC0 licence files,
  https://github.com/NafisRayan/Animate-Rigged-Humanoid-No-Blender .

### Smoothness pass that came with them

Real people cost more triangles than mini characters, so the game now
animates far people at a lower rate (30m/55m tiers, and the FPS
governor can trim further), drops eyes/brows/hair beyond the quality
mode's people-detail distance, and only casts people shadows within
34m. Clothing and materials are cached by style, animations are
retargeted once per skeleton (four cover everybody), and the cast
stays few on screen with the existing 130m actor culling.

New total: **154 GLB files, about 21 MB**, all local, no runtime
network.

## 1.3 — Mint realistic cars and Quaternius textured buildings (2026-12-21)

### Cars — Mint (mint.gg), CC0 1.0

Each model's own page was checked on 2026-12-21 and states "CC0 1.0" (public domain, commercial use, no attribution). Licence: https://creativecommons.org/publicdomain/zero/1.0/. The downloads are single meshes with baked-in wheels, so the pipeline cut the baked wheels out, rebuilt separate pivoted wheels that steer and spin, simplified the body, kept the 512px colour texture plus a 256px normal map, and dropped the ORM map. No recognizable real-world brand badges appear in the previews or textures; a cartoonish "luxury SUV" candidate was rejected. Daladala route boards, bajaj and boda identity stay Tanzanian; lorry, ambulance and fire truck remain Kenney because Mint has no CC0 equivalent.

- `rcar-hatch.glb` ← Cream Hatchback Car — https://mint.gg/free-3d-models/cream-hatchback-car — 18636 tris / 2156 KB as downloaded, 7126 body tris / 521 KB shipped
- `rcar-luxury.glb` ← Black Luxury Car — https://mint.gg/free-3d-models/black-luxury-car — 19556 tris / 1859 KB as downloaded, 8599 body tris / 525 KB shipped
- `rcar-minivan.glb` ← Blue Minivan — https://mint.gg/free-3d-models/blue-minivan — 19180 tris / 2051 KB as downloaded, 7442 body tris / 554 KB shipped
- `rcar-pickup.glb` ← Blue Pickup Truck — https://mint.gg/free-3d-models/blue-pickup-truck — 18960 tris / 1867 KB as downloaded, 8860 body tris / 615 KB shipped
- `rcar-police.glb` ← Black and White Police Car — https://mint.gg/free-3d-models/black-and-white-police-car — 19778 tris / 1686 KB as downloaded, 8613 body tris / 559 KB shipped
- `rcar-sedan.glb` ← Realistic Modern Car — https://mint.gg/free-3d-models/realistic-modern-car — 19326 tris / 1837 KB as downloaded, 9269 body tris / 561 KB shipped
- `rcar-sedan2.glb` ← Silver Sedan Car — https://mint.gg/free-3d-models/silver-sedan-car — 19736 tris / 1961 KB as downloaded, 8433 body tris / 565 KB shipped
- `rcar-sport.glb` ← Red Sports Car — https://mint.gg/free-3d-models/red-sports-car — 19408 tris / 1810 KB as downloaded, 7709 body tris / 513 KB shipped
- `rcar-suv.glb` ← Compact SUV — https://mint.gg/free-3d-models/compact-suv — 19024 tris / 1697 KB as downloaded, 7352 body tris / 518 KB shipped
- `rcar-suv2.glb` ← White Crossover SUV — https://mint.gg/free-3d-models/white-crossover-suv — 18912 tris / 1872 KB as downloaded, 7036 body tris / 474 KB shipped
- `rcar-taxi.glb` ← White Taxi Sedan — https://mint.gg/free-3d-models/white-taxi-sedan — 19416 tris / 1577 KB as downloaded, 9882 body tris / 558 KB shipped
- `rcar-wagon.glb` ← Electric Station Wagon — https://mint.gg/free-3d-models/electric-station-wagon — 19106 tris / 1668 KB as downloaded, 9236 body tris / 538 KB shipped

### Buildings — Quaternius Ultimate Textured Buildings, CC0

Pack page: https://quaternius.com/packs/ultimatetexturedbuildings.html — the License.txt inside the download states "CC0 1.0 Universal (CC0 1.0) Public Domain Dedication". Twenty-four finished buildings were converted from OBJ to GLB, repainted into Tanzanian wall palettes, and given dark roofs; English sign/casino models were not used. Tall blocks keep the game's own painted Kariakoo facades, now drawn at double resolution.

- `qb-1.glb` ← 1Story — 2824 tris, 185 KB
- `qb-1gable.glb` ← 1Story_GableRoof — 1684 tris, 118 KB
- `qb-1round.glb` ← 1Story_RoundRoof — 2408 tris, 168 KB
- `qb-2.glb` ← 2Story — 3536 tris, 234 KB
- `qb-2b.glb` ← 2Story_2 — 4106 tris, 265 KB
- `qb-2balcony.glb` ← 2Story_Balcony — 4210 tris, 274 KB
- `qb-2center.glb` ← 2Story_Center — 3282 tris, 211 KB
- `qb-2columns.glb` ← 2Story_Columns — 3620 tris, 240 KB
- `qb-2double.glb` ← 2Story_Double — 4062 tris, 265 KB
- `qb-2gable.glb` ← 2Story_GableRoof — 3200 tris, 209 KB
- `qb-2round.glb` ← 2Story_RoundRoof — 2714 tris, 194 KB
- `qb-2side.glb` ← 2Story_Sidehouse — 5646 tris, 368 KB
- `qb-2slim.glb` ← 2Story_Slim — 2884 tris, 190 KB
- `qb-2stairs.glb` ← 2Story_Stairs — 4116 tris, 265 KB
- `qb-2wide.glb` ← 2Story_Wide — 5044 tris, 315 KB
- `qb-2wide2.glb` ← 2Story_Wide_2Doors — 7838 tris, 490 KB
- `qb-3balcony.glb` ← 3Story_Balcony — 5204 tris, 329 KB
- `qb-3slim.glb` ← 3Story_Slim — 3716 tris, 242 KB
- `qb-3small.glb` ← 3Story_Small — 3352 tris, 211 KB
- `qb-4.glb` ← 4Story — 6862 tris, 438 KB
- `qb-4center.glb` ← 4Story_Center — 6314 tris, 405 KB
- `qb-4wide.glb` ← 4Story_Wide_2Doors — 13564 tris, 835 KB
- `qb-4widroof.glb` ← 4Story_Wide_2Doors_Roof — 12638 tris, 769 KB
- `qb-6stack.glb` ← 6Story_Stack — 6118 tris, 384 KB

The model folder now holds 165 GLB files (about 31 MB before APK compression); the retired Kenney city/suburban buildings and the replaced Kenney cars were removed rather than left to preload.

## Radio music — real CC songs (2026-12-21)

Every track came from OpenGameArt and its licence was checked on its own page that day. Files ship at 72 kbps MP3 (about 10 MB for ten full songs). A cafe-jazz candidate was dropped because its page did not state a clear CC licence. Songs the player imports stay in IndexedDB on their device and never ship with the game.

- `bongo-karibu.mp3` — "Karibu Watu Wangu" by Varon Kein, CC-BY 4.0, 110s, 860 KB — https://opengameart.org/content/karibu-watu-wangu — notice: Attribute as Patrick de Arteaga and a link to patrickdearteaga.com
- `bongo-tribal.mp3` — "Tribal" by Of Far Different Nature, CC0, 192s, 1502 KB — https://opengameart.org/content/tribal
- `bongo-jungle.mp3` — "Jungle Jumpin'" by Scrabbit, CC-BY 4.0, 125s, 975 KB — https://opengameart.org/content/jungle-jumpin — notice: "Jungle Jumpin'" by Scott Elliott
- `party-funky.mp3` — "Funky Dance" by FunnyDude, CC-BY 4.0, 22s, 172 KB — https://opengameart.org/content/funky-dance — notice: You may need to credit me for the music, BUT you're allowed to modify, remix, and do other stuff as along you credit me!
- `party-palm.mp3` — "Palm Tree Paradise Party" by glitchart, CC-BY 4.0, 125s, 977 KB — https://opengameart.org/content/palm-tree-paradise-party-davidkbd-vs-eric-matyas — notice: Palm tree paradise Party & Tropical Trance Album: "Pixel Paradise Grooves, Summer-chiptune Music Pack" Author: DavidKBD Url: https://davidkbd.itch.io/pixel-para
- `coast-summer.mp3` — "Long Summer Nights" by glitchart, CC-BY 4.0, 208s, 1621 KB — https://opengameart.org/content/long-summer-nights-davidbkd — notice: Long Summer Nights & Island Dreams & Golden Hour Groove Author: DavidKBD From the album "Pixel Paradise Grooves, Summer-chiptune Music Pack" URL: https://davidk
- `coast-sunset.mp3` — "Sunset Magic" by Tausdei, CC-BY 4.0, 168s, 1311 KB — https://opengameart.org/content/sunset-magic
- `hiphop-beat.mp3` — "New Hip Hop Beat" by vandalorum, CC-BY 4.0, 128s, 1000 KB — https://opengameart.org/content/hiphop-old-school-chill-themes
- `hiphop-lazy.mp3` — "Lazy Saturday" by vandalorum, CC-BY 4.0, 73s, 571 KB — https://opengameart.org/content/hiphop-old-school-chill-themes
- `jazz-summer.mp3` — "Summer Vibe Jazz" by migfus20, CC-BY 4.0, 154s, 1205 KB — https://opengameart.org/content/summer-vibe-jazz
