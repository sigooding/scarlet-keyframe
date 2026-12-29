# Which 3D set each scene is in

The user, 21 Dec 2026: "created 3d world map of the movie for references", and "probably will need some refinements
when we use it". This is the lookup from a scene of the film to its place in the 3D world map, so a take can start
from it. How to use the map for a take, and how to refine a set, is at the top of `README.md` in this folder.

- **Tokyo** is `world.js` (`world.html`, viewer `node serve.cjs world-view.html 4176`): 25 sets in one city, true north
  up. **Boso** is `boso.js` (`boso-view.html`, port 4180): the coast, the highway and the roadside inn. Each set is also
  its own page (`<set>.html`, viewer `<set>-view.html`), and the maps load the same file, so a fix to a set shows in
  both.
- **Sheets** are the set's renders in `takes/greybox-guides/` (`<set>-plan.jpg`, `-views`, `-shots`, `-blocking`,
  `-over`, `-audit`). **Empty sets** are the Route 2 pictures in `public/film/img/sets/` (listed in its `index.json`
  with their scenes).
- To find a shot's scene: `npx vite-node .claude/skills/kling-video/scripts/shot-info.ts <beatId>` (its `scene`).

## Scenes

| Scene | Title | 3D set | Map | Empty sets (`public/film/img/sets/`) |
|---|---|---|---|---|
| `nw_prologue` | The Hive, remembered | `hive.js` (the outside) | Tokyo | `hive-escape-night/plan.jpg` |
| `nw_s1` | The backstreet | `lane.js` | Tokyo | `backstreet-kanda-night/` (north, south, aerial, plan) |
| `nw_s2` | The small bar | `bar.js` | Tokyo | `small-bar-night/` (in, out, behind-counter, plan) |
| `nw_s3`, `nw_s4` | Three days later; Vera's apartment | `vera.js` | Tokyo | `vera-apartment-day/` (wide, reverse, plan) |
| `nw_s5` | The front counter | `s5.js` | Tokyo | `police-reception-night/plan.jpg` |
| `nw_s6` | The interview room | `s6.js` | Tokyo | `police-interview-night/` (wide, reverse, east, west, plan) |
| `nw_s7` | The detectives' room | `ishida.js` | Tokyo | `police-detectives-room/plan.jpg` |
| `nw_s8` | We're closed | `bar.js` | Tokyo | `small-bar-night/plan.jpg` |
| `nw_s9` | Behind the counter | `bar.js` and `lane.js` (outside the bar's door, in the lane) | Tokyo | — |
| `nw_s10`, `nw_s11` | Depends who's calling; Two men laughing | `office.js`; the street outside (412) is `world.js`'s link 8; the stairs (242) are `office.js`'s `stairs` job | Tokyo | `jack-office-night/wide-stairs.jpg`: the indoor staircase outside the open door, as in 242, 193, 189 and 435 (the user, 22 Dec 2026: "the staircase"), and `west.jpg` for Vera at the desk or the door; the older wide and reverse show rain there |
| `nw_s12` | The strap | `lane.js` | Tokyo | `backstreet-kanda-night/` |
| `nw_s14` | Someone who meant to come back | `mara.js` | Tokyo | `mara-apartment-day/plan.jpg` |
| `nw_s14a` | Forty metres | **no set yet** (inside Jack's car, Kanda's streets) | — | — |
| `nw_s15` | Forgotten by the city | `hive.js` | Tokyo | `hive-escape-night/plan.jpg` |
| `nw_s16` | Everybody sees him | `hive.js`, `kaneko.js` | Tokyo | `hive-escape-night/`, `kaneko-counter-day/` |
| `nw_s17`, `nw_s19` | You got old; Past midnight | `kaneko.js` (the counter) | Tokyo | `kaneko-counter-day/plan.jpg` |
| `nw_s18`, `nw_s21` | After the last train; Footsteps on the stairs | `office.js` | Tokyo | `jack-office-night/wide-stairs.jpg` |
| `nw_m18` | Montage: to the Hive, after the last train | `hive-walk.js` | Tokyo | `hive-walk-cutscene-night/plan.jpg` |
| `nw_s20`, `nw_s20_b`, `nw_s20_c`, `nw_s25` | Prove it; The number 114 | `kaneko.js` (the storeroom) | Tokyo | `kaneko-storeroom-night/plan.jpg` |
| `nw_s22` | Somewhere like this | `noodle-arch.js` | Tokyo | `noodle-arch-night/plan.jpg` |
| `nw_s23` | You never call | `yakitori.js` | Tokyo | `yakitori-stall-night/plan.jpg` |
| `nw_s25a` | Breakfast | `breakfast.js` | Tokyo | `breakfast-counter-morning/plan.jpg` |
| `nw_s26` | The second hand | **no set yet** (a commuter train going round the city) | — | — |
| `nw_s27` | The old song | **no set yet** (a small crossing with the chiming signal, by day) | — | — |
| `nw_s27a` | She was here | `bar.js` | Tokyo | `small-bar-night/plan.jpg` |
| `nw_s28`, `nw_s29` | The sea wall steps; The tea she does not want to pour | `boso.js` | Boso | `sakai-house-day/plan.jpg` |
| `nw_s30`, `nw_s50` | A light ahead; Hand starts to shake | `boso.js` (the country highway) | Boso | — |
| `nw_s31`–`nw_s35`, `nw_s37`, `nw_s38`, `nw_cut_inn-raid_01`–`37` | The roadside inn and the raid | `inn.js` (the full inn, built by `inn-set.js`; the raid's 36 cameras are in `inn-raid.js`, after them the 8 that the plan of 26 Dec changed or added, `board` 36 to 43, and the yard take's 5, `board` 44 to 48, and the last four takes' 23, `board` 49 to 71; `boardempty` renders any of them with nobody there); `boso.js` (the coast map; its inn is still the first layout) | Boso | `inn-lobby-night/` (wide, plan), `inn-stairs-night/`, `inn-corridor-night/`, `inn-bath-night/`, `inn-room-night/`, `inn-back-porch-night/` |
| `nw_s36` | Come back safe anyway | `inn.js` (lobby, the payphone) and `vera.js` (her end of the call) | Boso, Tokyo | `inn-lobby-night/`, `vera-apartment-night/wide.jpg` |
| `nw_s51` | The model, corrected | `kurose.js` | Tokyo | `kurose-office-day/plan.jpg` |
| `nw_s52`, `nw_s53` | She pulls him in; Pink water | `vera.js` | Tokyo | `vera-apartment-day/` |
| `nw_m53` | Montage: the night after Pink water | `vera.js` (the basin, the phone) | Tokyo | `vera-apartment-day/plan.jpg` |
| `nw_s53a` | There was no car | `toto.js` | Tokyo | `toto-shimbun-day/plan.jpg` |
| `nw_s54` | Everything is still there | **no set yet** (a tobacconist's kiosk in a covered arcade) | — | — |
| `nw_s55`, `nw_s56`, `nw_s58` | They match; The third stool; Bring her | `kaneko.js` (the counter) | Tokyo | `kaneko-counter-day/plan.jpg` |
| `nw_s57`, `nw_s60` | Three feet away; I want my sister | `kaneko.js` (the storeroom) | Tokyo | `kaneko-storeroom-night/plan.jpg` |
| `nw_s59` | It rings. Nobody answers. | `boso.js` (Mrs. Sakai's house) | Boso | `sakai-house-day/plan.jpg` |
| `nw_s61` | Nine o'clock | `bridge-car.js` | Tokyo | `ishida-car-expressway-night/plan.jpg` |
| `nw_s62` | Like a date | **no set yet** (the same small crossing as `nw_s27`, at night) | — | — |
| `nw_s63` | No questions | `ueno.js` | Tokyo | `kato-lockers-ueno-night/plan.jpg` |
| `nw_s63a` | Not another day | `ueno.js`, `pachinko.js` | Tokyo | `kato-lockers-ueno-night/`, `pachinko-parlour-night/` |
| `nw_s64` | Behind the counter | `bar.js` | Tokyo | `small-bar-night/` |
| `nw_s65`, `nw_s65_b` | The wine-red dress | `vera.js` | Tokyo | `vera-apartment-day/plan.jpg` |
| `nw_s66`, `nw_s72` | Waiting for someone; The call | `hotel.js` | Tokyo | `hotel-lounge-night/plan.jpg` |
| `nw_s67`, `nw_s70`, `nw_s71` | A different clock; Position; Everyone's awake | `hive.js` | Tokyo | `hive-escape-night/plan.jpg` |
| `nw_s68`, `nw_s69` | Rice balls for the car; Vera would love this | `hive.js`, `kaneko.js` | Tokyo | `hive-escape-night/`, `kaneko-counter-day/`, `kaneko-storeroom-night/` |
| `nw_song_bad-guy_01`–`08`, `43` | The Bad Guy song: the hotel | `hotel.js` | Tokyo | `hotel-lounge-night/plan.jpg` |
| `nw_song_bad-guy_07`–`47` (not `43`) | The Bad Guy song: Vera's run, the meeting under the tracks | `run.js` | Tokyo | `vera-run-night/plan.jpg` |
| `nw_song_bad-guy_48`–`55` | The Bad Guy song: back at her flat | `vera.js` | Tokyo | `vera-apartment-day/plan.jpg` |
| `nw_s76_maras_message`, `nw_s78`, `nw_s79` | Mara's message; No name; Her father's handwriting | `vera.js` | Tokyo | `vera-apartment-day/` |
| `nw_s77_after` | The envelope | `office.js` | Tokyo | `jack-office-night/` |
| `nw_s77a` | The black glass | `kurose-street.js` | Tokyo | `kurose-street-predawn/plan.jpg` |
| `nw_s80`, `nw_s96` | Where to find them; A minute fast | `ishida.js` | Tokyo | `police-detectives-room/plan.jpg` |
| `nw_s81` | Without a toast | `bar.js` | Tokyo | `small-bar-night/plan.jpg` |
| `nw_s82`, `nw_s82a` | Start with my part; The notebook photocopied | `toto.js` | Tokyo | `toto-shimbun-day/plan.jpg` |
| `nw_s83` | It's just a face | `kurose.js` | Tokyo | `kurose-office-day/plan.jpg` |
| `nw_s84` | Three feet away | `kaneko.js` (the storeroom) | Tokyo | `kaneko-storeroom-night/plan.jpg` |
| `nw_song_raid_01`–`35` | The raid on the Hive (`s85`–`s92`) | `hive.js`, `kaneko.js` | Tokyo | `hive-escape-night/plan.jpg`, `kaneko-counter-day/plan.jpg` |
| `nw_s92_after` | Until us | `run.js` (Viaduct Road by the Hive), `hive.js` | Tokyo | `vera-run-night/plan.jpg` |
| `nw_s93`, `nw_s94` | He knows this car; The lit window | `s5.js` (outside, Precinct Ave) | Tokyo | `police-reception-night/plan.jpg` |
| `nw_s95` | Taillights | `lane.js` (its pictures show scene 1's backstreet: the barber's pole, the vending machine) | Tokyo | `backstreet-kanda-night/` |
| `nw_song_service_01`–`35` | Mara's service (`s97a`) | `service.js` | Tokyo | `mara-service-room-dusk/plan.jpg` |
| `nw_s98` | The rain has stopped | `rooftop.js` | Tokyo | `jack-rooftop-day/plan.jpg` |
| `nw_s99a` | The Hive coming down, then the plaza | `hive.js` (the demolition); **the plaza has no set yet** (`kurose.js` holds its model in the vitrine) | Tokyo | — |
| `nw_s100` | The city goes on | `kaneko-new.js` | Tokyo | `kaneko-new-night/plan.jpg` |

## Not in the map yet

Five places have no 3D set: Jack's car on the move (`nw_s14a`), the commuter train (`nw_s26`), the small crossing with
the chiming signal (`nw_s27` by day, `nw_s62` at night), the tobacconist's kiosk in the covered arcade (`nw_s54`), and
the plaza after the Hive (`nw_s99a`). Build one when a take needs it, as its own `<set>.js` like the others, and mount
it in `world.js`.

The scene lists in `world.js`'s `PLACES` are rougher than this table (Kaneko's says `s55–69`, which takes in other
places). Where they disagree, this table and `public/film/img/sets/index.json` are right; fix `PLACES` when the map is
next refined.
