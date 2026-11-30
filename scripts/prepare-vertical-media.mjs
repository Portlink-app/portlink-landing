/**
 * Deterministic responsive WebP derivatives and provenance manifest for Embark vertical photography.
 * Run with: node --import tsx scripts/prepare-vertical-media.mjs [--check]
 * Zero upscaling, zero external hotlinks, real camera EXIF verification, explicit focal points and SHA-256 checks.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const TARGET_WIDTHS = [640, 960, 1440]

const SOURCES = [
  {
    id: "rib-boat-tours-hero",
    vertical: "rib-boat-tours",
    slot: "hero",
    originalFile: "rib-boat-tours-hero.jpg",
    alt: "Aerial view of a fast motorboat cutting a white wake across deep turquoise coastal water beside rocky shallows",
    caption: "Fast excursion boat cutting a crisp wake across deep coastal water.",
    focus: { x: 0.4, y: 0.25 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:On_a_motorboat_near_a_reef_(Unsplash).jpg",
      creator: "Dawid Zawiła",
      camera: "Canon EOS 450D · 50mm · f/7.1 · ISO 100",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "rib-boat-tours-experience",
    vertical: "rib-boat-tours",
    slot: "experience",
    originalFile: "rib-boat-tours-experience.jpg",
    alt: "Rigid inflatable boat carrying passengers in expedition gear across misty Arctic water beside floating glacial ice",
    caption: "Passengers aboard an inflatable expedition boat passing coastal glacial ice.",
    focus: { x: 0.62, y: 0.56 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Zodiac_passing_by_a_small_piece_of_an_iceberg_(Unsplash).jpg",
      creator: "Yuriy Rzhemovskiy",
      camera: "Canon EOS 5D Mark II · 40mm · f/8 · ISO 400",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "boat-sightseeing-hero",
    vertical: "boat-sightseeing",
    slot: "hero",
    originalFile: "boat-sightseeing-hero.jpg",
    alt: "White passenger sightseeing vessel cruising calmly across glassy alpine lake water in soft morning mist",
    caption: "Passenger sightseeing vessel gliding across calm morning water.",
    focus: { x: 0.44, y: 0.58 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Ocean_Vessels_in_Vevey_(Unsplash).jpg",
      creator: "Samuel Zeller",
      camera: "FUJIFILM X-Pro2 · 35mm · f/8 · ISO 400",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "boat-sightseeing-experience",
    vertical: "boat-sightseeing",
    slot: "experience",
    originalFile: "boat-sightseeing-experience.jpg",
    alt: "Passengers standing along the open bow deck of a sightseeing vessel watching a tidewater glacier across a calm fjord",
    caption: "Guests watching a tidewater glacier from the open observation bow deck.",
    focus: { x: 0.5, y: 0.46 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:GLBA_beautiful_views_from_a_cruise_ship_(35353597870).jpg",
      creator: "National Park Service, Alaska Region",
      camera: "Canon PowerShot SD450 · 5.8mm · f/5.6",
      license: "Public Domain (PDM)",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "whale-watching-hero",
    vertical: "whale-watching",
    slot: "hero",
    originalFile: "whale-watching-hero.jpg",
    alt: "Humpback whale tail fluke rising above dark steel-blue coastal waters during a deep dive",
    caption: "Humpback whale fluke rising above deep coastal waters.",
    focus: { x: 0.5, y: 0.56 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Humpback_Whale_Tail_Dive_Tongass_HEH_19b_(52502029662).jpg",
      creator: "Forest Service Alaska Region, USDA",
      camera: "NIKON D750 · 80mm · f/9 · ISO 1250",
      license: "Public Domain (PDM)",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "whale-watching-experience",
    vertical: "whale-watching",
    slot: "experience",
    originalFile: "whale-watching-experience.jpg",
    alt: "Traditional wooden whale-watching vessel carrying passengers across open North Atlantic waters off Husavik, Iceland",
    caption: "Whale-watching vessel sailing open North Atlantic waters off Husavik.",
    focus: { x: 0.54, y: 0.52 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:North_Sailing_-_H%C3%BAsav%C3%ADk_Whale_Watching,_H%C3%BAsav%C3%ADk,_Iceland_(Unsplash).jpg",
      creator: "Davide Cantelli",
      camera: "Panasonic DMC-GM1 · 32mm · f/9 · ISO 200",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "kayak-tours-hero",
    vertical: "kayak-tours",
    slot: "hero",
    originalFile: "kayak-tours-hero.jpg",
    alt: "Touring kayaks lined up along the water edge of a glassy mountain lake beneath forested slopes",
    caption: "Touring kayaks staged at the launch edge of a mountain lake.",
    focus: { x: 0.5, y: 0.58 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Kayaks_on_a_mountain_lake_(Unsplash).jpg",
      creator: "Matheus Bandoch",
      camera: "NIKON D5100 · 18mm · f/11 · ISO 100",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "kayak-tours-experience",
    vertical: "kayak-tours",
    slot: "experience",
    originalFile: "kayak-tours-experience.jpg",
    alt: "Red touring kayaks resting on a mountain lake shore looking out toward calm water and steep coastal hills",
    caption: "Small-group kayak pod ready to launch across still mountain water.",
    focus: { x: 0.42, y: 0.58 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Red_kayaks_on_a_mountain_lake_(Unsplash).jpg",
      creator: "Faye Cornish",
      camera: "NIKON D7000 · 48mm · f/11 · ISO 100",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "fishing-charters-hero",
    vertical: "fishing-charters",
    slot: "hero",
    originalFile: "fishing-charters-hero.jpg",
    alt: "Working coastal fishing vessels moored at a timber harbour pier beneath overcast northern mountains",
    caption: "Coastal fishing vessels moored along a northern timber harbour pier.",
    focus: { x: 0.54, y: 0.52 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Fishing_Boats.Hoonah._Alaska._-_Flickr_-_Bernard_Spragg.jpg",
      creator: "Bernard Spragg. NZ from Christchurch, New Zealand",
      camera: "SONY DSLR-A580 · 18mm · f/10 · ISO 100",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "fishing-charters-experience",
    vertical: "fishing-charters",
    slot: "experience",
    originalFile: "fishing-charters-experience.jpg",
    alt: "Two anglers casting fishing rods from the open deck of a center-console charter fishing boat on calm water",
    caption: "Charter guests casting sea-angling rods from the open boat deck.",
    focus: { x: 0.54, y: 0.48 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Florida_Bay_Fishing_(4),_NPSPhoto,_R._Cammauf_(9255459729).jpg",
      creator: "Everglades NPS from Homestead, Florida, United States",
      camera: "Canon EOS 10D · 75mm · f/16 · ISO 400",
      license: "Public Domain (PDM)",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "sailing-charters-hero",
    vertical: "sailing-charters",
    slot: "hero",
    originalFile: "sailing-charters-hero.jpg",
    alt: "Cruising sailing yacht under full white sails tacking across deep blue coastal sea water",
    caption: "Cruising yacht under full sail crossing open coastal waters.",
    focus: { x: 0.44, y: 0.54 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Tatiana_Zhukova_2016-08-12_(Unsplash).jpg",
      creator: "Tatiana Zhukova",
      camera: "NIKON D750 · 50mm · f/5.6 · ISO 160",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "sailing-charters-experience",
    vertical: "sailing-charters",
    slot: "experience",
    originalFile: "sailing-charters-experience.jpg",
    alt: "Sailing yacht moving across open sunlit ocean swells with white canvas sails trimmed against the breeze",
    caption: "Charter sailing yacht trimming canvas on an open-water passage.",
    focus: { x: 0.58, y: 0.5 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:ANGELA_FRANKLIN_2015_(Unsplash).jpg",
      creator: "ANGELA FRANKLIN",
      camera: "NIKON D7000 · 66mm · f/7.1 · ISO 200",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "floating-saunas-hero",
    vertical: "floating-saunas",
    slot: "hero",
    originalFile: "floating-saunas-hero.jpg",
    alt: "Overhead view of a warm-lit timber waterfront cabin and swim deck reached by a wooden walkway over deep emerald water",
    caption: "Waterfront timber cabin and swim deck connected by a wooden gangway.",
    focus: { x: 0.58, y: 0.56 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Aerial_view_of_a_boathouse_(Unsplash).jpg",
      creator: "Nathan Anderson",
      camera: "DJI FC6310 · 8.8mm · f/2.8 · ISO 100",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "floating-saunas-experience",
    vertical: "floating-saunas",
    slot: "experience",
    originalFile: "floating-saunas-experience.jpg",
    alt: "Dark Nordic timber lakeside sauna with chimney and wooden walkway descending directly to calm lake water in Finland",
    caption: "Nordic timber lakeside sauna with wooden walkway down to the water.",
    focus: { x: 0.44, y: 0.54 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Eerikkil%C3%A4,_Tammela,_Finland_(03).jpg",
      creator: "Kanta-Hämeen kuvapankki",
      camera: "Canon EOS 80D · 17mm · f/16 · ISO 640",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "northern-lights-tours-hero",
    vertical: "northern-lights-tours",
    slot: "hero",
    originalFile: "northern-lights-tours-hero.jpg",
    alt: "Vivid green aurora borealis ribbons glowing above dark coastal mountain peaks in Lofoten, Norway",
    caption: "Green aurora borealis arching over coastal peaks in Lofoten, Norway.",
    focus: { x: 0.5, y: 0.48 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Lofoten,_Norway_(Unsplash_dVV1h3odR9s).jpg",
      creator: "Johannes Groll",
      camera: "NIKON D5300 · 12mm · f/4 · ISO 1000",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "northern-lights-tours-experience",
    vertical: "northern-lights-tours",
    slot: "experience",
    originalFile: "northern-lights-tours-experience.jpg",
    alt: "Northern lights dancing across a starry Arctic night sky above snow-covered terrain at Lake Myvatn, Iceland",
    caption: "Clear Arctic night skies glowing with northern lights over Lake Myvatn.",
    focus: { x: 0.52, y: 0.48 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:M%C3%BDvatn,_Iceland_(Unsplash).jpg",
      creator: "Jan northlandscapes",
      camera: "NIKON D750 · 16mm · f/4 · ISO 1250",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "dog-sledding-hero",
    vertical: "dog-sledding",
    slot: "hero",
    originalFile: "dog-sledding-hero.jpg",
    alt: "Team of sled dogs pulling a wooden dog sled and musher across a sunlit snowfield",
    caption: "Husky sled team running across an open winter snowfield.",
    focus: { x: 0.44, y: 0.56 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Dog_sled_pulled_by_dogs_(Unsplash).jpg",
      creator: "fox jia foxjeef",
      camera: "Canon EOS 5D Mark III · 35mm · f/3.5 · ISO 400",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "dog-sledding-experience",
    vertical: "dog-sledding",
    slot: "experience",
    originalFile: "dog-sledding-experience.jpg",
    alt: "Harnessed sled dogs resting along the snow-packed Kungsleden winter trail in northern Sweden",
    caption: "Harnessed sled dogs paused along the Kungsleden winter trail.",
    focus: { x: 0.52, y: 0.56 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Kungsleden_sled_dogs_(Unsplash).jpg",
      creator: "James Padolsey",
      camera: "SONY DSC-HX50 · 4.3mm · f/6.3 · ISO 80",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "snowmobile-tours-hero",
    vertical: "snowmobile-tours",
    slot: "hero",
    originalFile: "snowmobile-tours-hero.jpg",
    alt: "Guided convoy of touring snowmobiles riding with headlights glowing along a groomed snowy pine forest trail",
    caption: "Guided touring snowmobile convoy following a snowy forest corridor.",
    focus: { x: 0.44, y: 0.54 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Snowmobile_tour_headed_to_the_Canyon_Village_Area_(47170881412).jpg",
      creator: "Yellowstone National Park",
      camera: "Canon EOS 5DS · 255mm · f/9 · ISO 400",
      license: "Public Domain (PDM)",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "snowmobile-tours-experience",
    vertical: "snowmobile-tours",
    slot: "experience",
    originalFile: "snowmobile-tours-experience.jpg",
    alt: "Rider view over a touring snowmobile windshield looking down a groomed snow track under crisp blue winter skies",
    caption: "Rider view looking down a groomed sunlit winter snowmobile trail.",
    focus: { x: 0.5, y: 0.48 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Snowmobile_Views_of_Lower_Geyser_Basin_(31455528860).jpg",
      creator: "Yellowstone National Park",
      camera: "Canon EOS 5DS · 24mm · f/8 · ISO 100",
      license: "Public Domain (PDM)",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "glacier-hiking-tours-hero",
    vertical: "glacier-hiking-tours",
    slot: "hero",
    originalFile: "glacier-hiking-tours-hero.jpg",
    alt: "Two glacier hikers walking across a vast crevassed alpine icefield beneath sculpted blue-white ice formations",
    caption: "Glacier hikers crossing an open crevassed alpine icefield.",
    focus: { x: 0.36, y: 0.64 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Glacier_Walk_(15795783840).jpg",
      creator: "U.S. Geological Survey",
      camera: "NIKON D7100 · 58mm · f/6.3 · ISO 100",
      license: "Public Domain (PDM)",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "glacier-hiking-tours-experience",
    vertical: "glacier-hiking-tours",
    slot: "experience",
    originalFile: "glacier-hiking-tours-experience.jpg",
    alt: "Translucent deep-blue glacial ice walls and vaulted ceiling inside a natural ice cave at Jokulsarlon, Iceland",
    caption: "Sculpted blue glacial ice walls inside a natural ice cave.",
    focus: { x: 0.5, y: 0.5 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Jokulsarlon_Ice_Caves_(Unsplash).jpg",
      creator: "Adam Jang",
      camera: "SONY ILCE-7M2 · 55mm · f/16 · ISO 250",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "rafting-tours-hero",
    vertical: "rafting-tours",
    slot: "hero",
    originalFile: "rafting-tours-hero.jpg",
    alt: "Inflatable whitewater raft carrying helmeted paddlers through foaming mountain river rapids",
    caption: "Guided whitewater raft running foaming mountain river rapids.",
    focus: { x: 0.52, y: 0.54 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Rafting,_F%C4%B1rt%C4%B1na_Deresi,_Rize_2014.jpg",
      creator: "Hamdigumus",
      camera: "Canon EOS 600D · 250mm · f/7.1 · ISO 100",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "rafting-tours-experience",
    vertical: "rafting-tours",
    slot: "experience",
    originalFile: "rafting-tours-experience.jpg",
    alt: "Small rafting crew paddling an inflatable boat down a clear emerald canyon river framed by rocky banks",
    caption: "Paddlers navigating a clear emerald river gorge on a guided raft trip.",
    focus: { x: 0.44, y: 0.56 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Rafting_Cetina_06.jpg",
      creator: "Cookies4ever",
      camera: "Panasonic DMC-FT4 · 4.9mm · f/3.3 · ISO 100",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "ski-touring-hero",
    vertical: "ski-touring",
    slot: "hero",
    originalFile: "ski-touring-hero.jpg",
    alt: "Backcountry alpine ski terrain with fresh snow slopes descending from jagged high-mountain ridges in bright winter light",
    caption: "High-alpine backcountry slopes in crisp winter touring conditions.",
    focus: { x: 0.48, y: 0.54 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Rock_on_the_north_side_of_Sommet_Nord_de_Sarenne,_Le_Freney-d%27Oisans,_2026.jpg",
      creator: "DimiTalen",
      camera: "NIKON Z50_2 · 21mm · f/9 · ISO 100",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "ski-touring-experience",
    vertical: "ski-touring",
    slot: "experience",
    originalFile: "ski-touring-experience.jpg",
    alt: "Backcountry skier pausing along a sunlit snowy mountain ridge overlooking sweeping alpine peaks",
    caption: "Backcountry skier looking across high-mountain ridge terrain.",
    focus: { x: 0.46, y: 0.54 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Brezovica,_Ferizaji_(Unsplash).jpg",
      creator: "Meddy Huduti",
      camera: "NIKON D7100 · 18mm · f/18 · ISO 200",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "walking-tours-hero",
    vertical: "walking-tours",
    slot: "hero",
    originalFile: "walking-tours-hero.jpg",
    alt: "Historic Gamla Stan waterfront buildings and spires in Stockholm reflected across icy winter water in golden light",
    caption: "Historic Nordic waterfront skyline along Stockholm old town.",
    focus: { x: 0.5, y: 0.52 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Stockholm_(Unsplash).jpg",
      creator: "Jon Flobrant",
      camera: "Canon EOS 6D · 35mm · f/5.6 · ISO 200",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "walking-tours-experience",
    vertical: "walking-tours",
    slot: "experience",
    originalFile: "walking-tours-experience.jpg",
    alt: "Narrow historic Nordic street lined with warm ochre and stone townhouses dusted with fresh winter snow",
    caption: "Historic old-town walking street lined with heritage Nordic facades.",
    focus: { x: 0.5, y: 0.52 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Snowy_stockholm_street_(Unsplash).jpg",
      creator: "Jason Briscoe",
      camera: "Canon EOS 6D · 50mm · f/5.6 · ISO 640",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "food-tours-hero",
    vertical: "food-tours",
    slot: "hero",
    originalFile: "food-tours-hero.jpg",
    alt: "Artisan tasting board arranged with aged cheeses, crisp flatbreads, seasonal berries and preserves on a deep navy table",
    caption: "Artisanal cheese, berry and preserve tasting board set for a small group.",
    focus: { x: 0.5, y: 0.5 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Summer_Cheese_Platter_(Unsplash).jpg",
      creator: "Brooke Lark",
      camera: "Canon EOS 5D Mark III · 40mm · f/5 · ISO 800",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "food-tours-experience",
    vertical: "food-tours",
    slot: "experience",
    originalFile: "food-tours-experience.jpg",
    alt: "Plated coastal seafood tasting dish with poached shellfish, herbs and delicate sauce served in fine ceramic",
    caption: "Plated coastal seafood course served at a culinary tasting stop.",
    focus: { x: 0.5, y: 0.52 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Gourmet_Seafood_(Unsplash).jpg",
      creator: "Julien Sarazin",
      camera: "NIKON D700 · 50mm · f/5.6 · ISO 640",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "bike-tours-hero",
    vertical: "bike-tours",
    slot: "hero",
    originalFile: "bike-tours-hero.jpg",
    alt: "Three cyclists riding single file down a quiet scenic mountain road toward snow-capped alpine peaks",
    caption: "Guided cyclists riding a scenic mountain road toward snow-capped peaks.",
    focus: { x: 0.44, y: 0.5 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Spring_Biking_on_the_Teton_Park_Road_(52098552658).jpg",
      creator: "GrandTetonNPS",
      camera: "Canon EOS Rebel T7i · 56mm · f/6.3 · ISO 100",
      license: "Public Domain (PDM)",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "bike-tours-experience",
    vertical: "bike-tours",
    slot: "experience",
    originalFile: "bike-tours-experience.jpg",
    alt: "Cyclist paused beside a modern step-through e-bike at a sunlit overlook above a forested mountain river valley",
    caption: "Rider pausing with an e-bike above a forested mountain river valley.",
    focus: { x: 0.34, y: 0.46 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Biking_in_Glacier_(48490236876).jpg",
      creator: "GlacierNPS",
      camera: "Canon EOS 5D Mark IV · 100mm · f/5.6 · ISO 100",
      license: "Public Domain (PDM)",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "bus-day-tours-hero",
    vertical: "bus-day-tours",
    slot: "hero",
    originalFile: "bus-day-tours-hero.jpg",
    alt: "Dark green scenic day-tour bus rounding a winding mountain tundra road beneath sweeping alpine slopes",
    caption: "Day-tour coach climbing a sweeping alpine mountain pass road.",
    focus: { x: 0.42, y: 0.56 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Any_Ordinary_Day-_Shuttle_Bus_(7945554054).jpg",
      creator: "Denali National Park and Preserve",
      camera: "NIKON D300S · 38mm · f/14 · ISO 320",
      license: "Public Domain (PDM)",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "bus-day-tours-experience",
    vertical: "bus-day-tours",
    slot: "experience",
    originalFile: "bus-day-tours-experience.jpg",
    alt: "Sightseeing passengers seen from behind inside an open-top mountain tour coach overlooking a deep blue alpine lake",
    caption: "Day-trip passengers taking in mountain lake views from an open-top coach.",
    focus: { x: 0.56, y: 0.46 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Sun_Road-_Red_Bus_Tour_(29951564264).jpg",
      creator: "GlacierNPS",
      camera: "NIKON D800E · 16mm · f/16 · ISO 640",
      license: "Public Domain (PDM)",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "wildlife-photography-tours-hero",
    vertical: "wildlife-photography-tours",
    slot: "hero",
    originalFile: "wildlife-photography-tours-hero.jpg",
    alt: "Wild white Arctic fox seated calmly on wind-sculpted snow during crisp blue-hour light in Iceland",
    caption: "Wild Arctic fox photographed in crisp blue-hour snow in Iceland.",
    focus: { x: 0.38, y: 0.54 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Arctic_Fox,_Iceland_2_(Unsplash).jpg",
      creator: "Jonatan Pie",
      camera: "SONY ILCE-7R · 300mm · f/10 · ISO 1600",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "wildlife-photography-tours-experience",
    vertical: "wildlife-photography-tours",
    slot: "experience",
    originalFile: "wildlife-photography-tours-experience.jpg",
    alt: "Field photographer in a red weatherproof shell seen from behind framing snow-dusted mountain ridges",
    caption: "Field photographer framing alpine ridges on a wildlife safari.",
    focus: { x: 0.46, y: 0.46 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Photographer_Hiking_(Unsplash).jpg",
      creator: "Cameron Kirby",
      camera: "SONY ILCE-6000 · 50mm · f/1.8 · ISO 400",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "brewery-winery-tours-hero",
    vertical: "brewery-winery-tours",
    slot: "hero",
    originalFile: "brewery-winery-tours-hero.jpg",
    alt: "Sunlit vineyard trellises overlooking a mist-filled valley under a pastel golden-hour sky",
    caption: "Estate vineyard rows overlooking a mist-filled valley at dusk.",
    focus: { x: 0.5, y: 0.58 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Vineyard_during_sunset_(Unsplash).jpg",
      creator: "Karsten Würth (@inf1783)",
      camera: "Pentax K-S2 · 18mm · f/8 · ISO 100",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "brewery-winery-tours-experience",
    vertical: "brewery-winery-tours",
    slot: "experience",
    originalFile: "brewery-winery-tours-experience.jpg",
    alt: "Craft stout tasting glass and flight paddles arranged across a weathered oak barrel top in warm taproom light",
    caption: "Craft beer tasting flight served atop a weathered oak barrel.",
    focus: { x: 0.46, y: 0.52 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Beer_on_a_barrel_top_(Unsplash).jpg",
      creator: "Alice Donovan Rouse",
      camera: "NIKON D750 · 35mm · f/2.5 · ISO 250",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "zipline-adventure-parks-hero",
    vertical: "zipline-adventure-parks",
    slot: "hero",
    originalFile: "zipline-adventure-parks-hero.jpg",
    alt: "Adventurer crossing a high timber-and-cable suspension bridge stretching through a dense evergreen forest canopy",
    caption: "High timber-and-cable canopy suspension bridge spanning an evergreen gorge.",
    focus: { x: 0.5, y: 0.48 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bridge_in_green_woods_(Unsplash).jpg",
      creator: "Eric Huang",
      camera: "SONY ILCE-7M2 · 24mm · f/2.8 · ISO 800",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
  {
    id: "zipline-adventure-parks-experience",
    vertical: "zipline-adventure-parks",
    slot: "experience",
    originalFile: "zipline-adventure-parks-experience.jpg",
    alt: "Harnessed climber ascending a steep sunlit sandstone cliff face above a high canyon ridge",
    caption: "Harnessed climber ascending a steep sunlit vertical rock route.",
    focus: { x: 0.44, y: 0.48 },
    provenance: {
      source: "Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Extreme_Climbing_(Unsplash).jpg",
      creator: "Cindy Chen",
      camera: "SONY ILCE-7 · 35mm · f/5.6 · ISO 100",
      license: "CC0 1.0 Universal",
      verifiedAt: "2026-11-30",
    },
  },
]

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const publicFile = (rel) => path.join(root, 'public', rel)

async function write(file, bytes) {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, bytes)
}

const assets = {}
let derivativeCount = 0
let largestMobile = 0
let largestDesktop = 0

for (const item of SOURCES) {
  const originalRel = `/embark-verticals/originals/${item.originalFile}`
  const input = await readFile(publicFile(originalRel))
  const sha256 = hash(input)
  const meta = await sharp(input).metadata()
  assert.ok(meta.width && meta.height, `${item.id}: missing intrinsic dimensions`)
  assert.ok(meta.width >= 1600 && meta.height >= 1000, `${item.id}: below minimum 1600x1000 (${meta.width}x${meta.height})`)
  assert.ok(meta.exif && meta.exif.length > 0, `${item.id}: missing real camera EXIF metadata`)

  const derivatives = []

  for (const w of TARGET_WIDTHS) {
    assert.ok(w <= meta.width, `${item.id}: refusing to upscale ${w} > ${meta.width}`)
    const budget = w <= 960 ? 180 * 1024 : 450 * 1024
    let bytes
    for (const q of [82, 78, 74, 70, 66]) {
      bytes = await sharp(input)
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: q, effort: 6 })
        .toBuffer()
      if (bytes.length <= budget) break
    }
    const outMeta = await sharp(bytes).metadata()
    assert.equal(outMeta.width, w, `${item.id}: derivative width mismatch`)
    assert.ok(outMeta.height, `${item.id}: derivative height missing`)

    const relSrc = `/embark-verticals/responsive/${item.id}-${w}.webp`
    const dest = publicFile(relSrc)
    if (check) {
      const existing = await readFile(dest)
      assert.equal(hash(existing), hash(bytes), `${item.id}: derivative drift at ${w}px`)
    } else {
      await write(dest, bytes)
    }

    if (w <= 960) largestMobile = Math.max(largestMobile, bytes.length)
    largestDesktop = Math.max(largestDesktop, bytes.length)
    derivatives.push({ src: relSrc, width: outMeta.width, height: outMeta.height })
    derivativeCount += 1
  }

  const fallback = derivatives[derivatives.length - 1]
  assets[item.id] = {
    id: item.id,
    vertical: item.vertical,
    slot: item.slot,
    src: fallback.src,
    originalSrc: originalRel,
    width: meta.width,
    height: meta.height,
    sha256,
    alt: item.alt,
    caption: item.caption,
    focus: item.focus,
    provenance: item.provenance,
    derivatives,
  }
}

assert.ok(largestMobile <= 180 * 1024, `Mobile budget exceeded: ${largestMobile} bytes > 180 KiB`)
assert.ok(largestDesktop <= 450 * 1024, `Desktop budget exceeded: ${largestDesktop} bytes > 450 KiB`)

const manifestJson = `${JSON.stringify({ version: 2, quality: 82, assets }, null, 2)}\n`
const manifestFile = path.join(root, 'lib/embark-verticals/media-manifest.json')
if (check) {
  assert.equal(await readFile(manifestFile, 'utf8'), manifestJson, 'media-manifest.json drift')
} else {
  await write(manifestFile, manifestJson)
}

console.log(
  JSON.stringify({
    mode: check ? 'checked' : 'generated',
    assets: SOURCES.length,
    derivatives: derivativeCount,
    largestMobileBytes: largestMobile,
    largestDesktopBytes: largestDesktop,
  }),
)
