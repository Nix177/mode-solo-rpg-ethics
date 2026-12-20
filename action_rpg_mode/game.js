import {sourceWindow} from "./frame-windows.js";
import { dossier } from "../council.js?v=50";
import {installTouch} from "./touch.js?v=nav2";
import {waypoint,frameWindow} from "./wayfinding.js?v=nav2";
let syncTouch;

const TILE_SIZE = 48;
const DEFAULT_WORLD_TILES = { w: 92, h: 58 };
const MAX_ENEMIES = 120;
const ASSET_VERSION = "20260519_chatfix1";

const RESOURCE_RULES = {
  runStaminaPerSecond: 24,
  basicStamina: { warrior: 10, mage: 0, hunter: 9 },
  basicMana: { warrior: 0, mage: 7, hunter: 0 },
  skillStamina: { warrior: { skill1: 15, skill2: 24 }, mage: { skill1: 0, skill2: 0 }, hunter: { skill1: 13, skill2: 22 } },
  skill1Mana: { warrior: 16, mage: 20, hunter: 15 },
  skill2Mana: { warrior: 26, mage: 34, hunter: 24 }
};

const CLASS_DEFS = {
  warrior: {
    id: "warrior",
    name: "Guerrier",
    desc: "Épée et bouclier. Encaisse les coups.",
    icon: "./assets/sprite_frames/player/warrior/walk/down/01.png",
    baseHp: 150,
    baseAttack: 15,
    baseDefense: 5,
    speed: 165,
    color: "#5db8ff",
    basicKind: "melee"
  },
  mage: {
    id: "mage",
    name: "Mage",
    desc: "Bâton et sorts. Contrôle la zone.",
    icon: "./assets/sprite_frames/player/mage/walk/down/01.png",
    baseHp: 105,
    baseAttack: 18,
    baseDefense: 2,
    speed: 160,
    color: "#b27cff",
    basicKind: "projectile"
  },
  hunter: {
    id: "hunter",
    name: "Chasseur",
    desc: "Arc et dague. Frappe à distance.",
    icon: "./assets/sprite_frames/player/hunter/walk/down/01.png",
    baseHp: 120,
    baseAttack: 16,
    baseDefense: 3,
    speed: 172,
    color: "#7de57f",
    basicKind: "projectile"
  }
};

const HERO_PRESETS = [
  { id: "ayla", label: "Ayla", color: "#33c4ff", icon: "./assets/profiles/hero_ayla.svg" },
  { id: "noah", label: "Noah", color: "#ffd166", icon: "./assets/profiles/hero_noah.svg" },
  { id: "mina", label: "Mina", color: "#6ee7b7", icon: "./assets/profiles/hero_mina.svg" },
  { id: "iris", label: "Iris", color: "#9ca3ff", icon: "./assets/profiles/hero_iris.svg" },
  { id: "kai", label: "Kai", color: "#f97316", icon: "./assets/profiles/hero_kai.svg" },
  { id: "nora", label: "Nora", color: "#f472b6", icon: "./assets/profiles/hero_nora.svg" }
];

const BIOME_PRESETS = {
  forest: {
    floor: "#2d4b2f",
    floorAlt: "#355b36",
    path: "#8d7f55",
    water: "#2b5c79",
    wall: "#213321"
  },
  urban: {
    floor: "#5a606c",
    floorAlt: "#656c79",
    path: "#7b8290",
    water: "#3f5676",
    wall: "#3f4351"
  },
  lab: {
    floor: "#6b7d85",
    floorAlt: "#748992",
    path: "#8b9ea6",
    water: "#41627c",
    wall: "#4a5a62"
  },
  hospital: {
    floor: "#95a6b0",
    floorAlt: "#a9b9c2",
    path: "#d9e2e7",
    water: "#6f8da0",
    wall: "#7a8d99"
  },
  space: {
    floor: "#2a2e45",
    floorAlt: "#313856",
    path: "#4a4f6a",
    water: "#253a52",
    wall: "#21233a"
  },
  coast: {
    floor: "#738b6b",
    floorAlt: "#85a076",
    path: "#e1c48c",
    water: "#2c6f99",
    wall: "#57705e"
  }
};

const ENEMY_TYPES = [
  {
    id: "raider",
    label: "Raiders",
    color: "#ef4444",
    hp: 42,
    speed: 90,
    atk: 9,
    range: 26,
    vision: 260,
    radius: 15,
    ranged: false
  },
  {
    id: "drone",
    label: "Drones",
    color: "#fb923c",
    hp: 30,
    speed: 110,
    atk: 7,
    range: 26,
    vision: 300,
    radius: 13,
    ranged: true
  },
  {
    id: "juggernaut",
    label: "Juggernauts",
    color: "#eab308",
    hp: 62,
    speed: 70,
    atk: 12,
    range: 30,
    vision: 220,
    radius: 18,
    ranged: false
  },
  {
    id: "stalker",
    label: "Stalkers",
    color: "#a855f7",
    hp: 34,
    speed: 132,
    atk: 8,
    range: 24,
    vision: 320,
    radius: 13,
    ranged: false
  }
];

const FX_PATHS = {
  slash_warrior: "../assets/rpg/fx/slash_warrior.png",
  burst_mage: "../assets/rpg/fx/burst_mage.png",
  slash_hunter: "../assets/rpg/fx/slash_hunter.png"
};

const PROP_IMAGE_PATHS = {
  wind: "../assets/vehicles_mixed/prop_wind_turbine_40_01.png",
  wagon: "../assets/vehicles_mixed/vehicle_rustic_wagon_3_01.png",
  buggy: "../assets/vehicles_mixed/vehicle_urban_buggy_26_01.png",
  transport: "../assets/vehicles_mixed/vehicle_urban_transport_34_01.png",
  habitat: "../assets/buildings_space/building_space_habitat_long.png",
  observatory: "../assets/buildings_space/building_space_observatory_03.png",
  gate: "../assets/buildings_space/building_space_gate_large.png",
  chest: "../assets/downloaded assets folders/sprites/objects/chest_02.png",
  rockWater: "../assets/downloaded assets folders/sprites/objects/rock_in_water_02.png",
  rockWaterAlt: "../assets/downloaded assets folders/sprites/objects/rock_in_water_05.png"
};

const GENERATED_PROP_IMAGE_PATHS = {
  tree: "./assets/generated_props/nature_tree_pine.png",
  treeBroad: "./assets/generated_props/nature_tree_pine.png",
  stoneCircle: "./assets/generated_props/nature_stone_circle.png",
  houseSmall: "./assets/generated_props/nature_small_house.png",
  shrine: "./assets/generated_props/nature_house_shrine.png",
  ore: "./assets/generated_props/mine_rocks_block.png",
  oreBlue: "./assets/generated_props/mine_rocks_block.png",
  oreGold: "./assets/generated_props/mine_rubble_pile.png",
  rock: "./assets/generated_props/mine_rubble_pile.png",
  mineCart: "./assets/generated_props/mine_cart_rails.png",
  terminal: "./assets/generated_props/labo_terminal_desk.png",
  antenna: "./assets/generated_props/labo_server_rack.png",
  solar: "./assets/generated_props/labo_control_station.png",
  energyPillar: "./assets/generated_props/labo_med_terminal.png",
  boat: "./assets/generated_props/port_fishing_boat.png",
  rowboat: "./assets/generated_props/port_rowboat.png",
  dock: "./assets/generated_props/port_dock_small.png"
};

// REGION_ASSETS_START
const REGION_PROP_IMAGE_PATHS = {
  "village_house_small": "./assets/region_assets/props/village_buildings/village_house_small.png",
  "village_house_chimney": "./assets/region_assets/props/village_buildings/village_house_chimney.png",
  "village_cottage_thatched": "./assets/region_assets/props/village_buildings/village_cottage_thatched.png",
  "village_blacksmith": "./assets/region_assets/props/village_buildings/village_blacksmith.png",
  "village_tavern": "./assets/region_assets/props/village_buildings/village_tavern.png",
  "village_general_store": "./assets/region_assets/props/village_buildings/village_general_store.png",
  "village_stable": "./assets/region_assets/props/village_buildings/village_stable.png",
  "village_well_roof": "./assets/region_assets/props/village_buildings/village_well_roof.png",
  "village_barn": "./assets/region_assets/props/village_buildings/village_barn.png",
  "village_windmill": "./assets/region_assets/props/village_buildings/village_windmill.png",
  "village_garden_hut": "./assets/region_assets/props/village_buildings/village_garden_hut.png",
  "village_notice_board": "./assets/region_assets/props/village_buildings/village_notice_board.png",
  "village_cart": "./assets/region_assets/props/village_props/village_cart.png",
  "village_barrel_stack": "./assets/region_assets/props/village_props/village_barrel_stack.png",
  "village_crate_stack": "./assets/region_assets/props/village_props/village_crate_stack.png",
  "village_market_stall": "./assets/region_assets/props/village_props/village_market_stall.png",
  "village_bench": "./assets/region_assets/props/village_props/village_bench.png",
  "village_lamp_post": "./assets/region_assets/props/village_props/village_lamp_post.png",
  "village_signpost": "./assets/region_assets/props/village_props/village_signpost.png",
  "village_water_trough": "./assets/region_assets/props/village_props/village_water_trough.png",
  "village_chopping_block": "./assets/region_assets/props/village_props/village_chopping_block.png",
  "village_sacks": "./assets/region_assets/props/village_props/village_sacks.png",
  "village_flower_planter": "./assets/region_assets/props/village_props/village_flower_planter.png",
  "village_fence_gate": "./assets/region_assets/props/village_props/village_fence_gate.png",
  "port_dock_section": "./assets/region_assets/props/port/port_dock_section.png",
  "port_warehouse": "./assets/region_assets/props/port/port_warehouse.png",
  "port_fish_market_stall": "./assets/region_assets/props/port/port_fish_market_stall.png",
  "port_boat_repair_shed": "./assets/region_assets/props/port/port_boat_repair_shed.png",
  "port_lighthouse": "./assets/region_assets/props/port/port_lighthouse.png",
  "port_mooring_posts": "./assets/region_assets/props/port/port_mooring_posts.png",
  "port_crane_hoist": "./assets/region_assets/props/port/port_crane_hoist.png",
  "port_fishing_boat": "./assets/region_assets/props/port/port_fishing_boat.png",
  "port_rowboat": "./assets/region_assets/props/port/port_rowboat.png",
  "port_fishing_nets": "./assets/region_assets/props/port/port_fishing_nets.png",
  "port_cargo_stack": "./assets/region_assets/props/port/port_cargo_stack.png",
  "port_harbor_office": "./assets/region_assets/props/port/port_harbor_office.png",
  "mine_entrance": "./assets/region_assets/props/mine/mine_entrance.png",
  "mine_cart_prop": "./assets/region_assets/props/mine/mine_cart_prop.png",
  "mine_rail_segment": "./assets/region_assets/props/mine/mine_rail_segment.png",
  "mine_pickaxe_rack": "./assets/region_assets/props/mine/mine_pickaxe_rack.png",
  "mine_ore_pile": "./assets/region_assets/props/mine/mine_ore_pile.png",
  "mine_crystal_ore_node": "./assets/region_assets/props/mine/mine_crystal_ore_node.png",
  "mine_support_beam": "./assets/region_assets/props/mine/mine_support_beam.png",
  "mine_lantern_post": "./assets/region_assets/props/mine/mine_lantern_post.png",
  "mine_supply_crates": "./assets/region_assets/props/mine/mine_supply_crates.png",
  "mine_rope_winch": "./assets/region_assets/props/mine/mine_rope_winch.png",
  "mine_lift_platform": "./assets/region_assets/props/mine/mine_lift_platform.png",
  "mine_workbench": "./assets/region_assets/props/mine/mine_workbench.png",
  "forest_large_magical_tree": "./assets/region_assets/props/forest_large/forest_large_magical_tree.png",
  "forest_twisted_glowing_tree": "./assets/region_assets/props/forest_large/forest_twisted_glowing_tree.png",
  "forest_fairy_mushroom_house": "./assets/region_assets/props/forest_large/forest_fairy_mushroom_house.png",
  "forest_rune_stone_large": "./assets/region_assets/props/forest_large/forest_rune_stone_large.png",
  "forest_glowing_crystal_cluster": "./assets/region_assets/props/forest_large/forest_glowing_crystal_cluster.png",
  "forest_ancient_arch": "./assets/region_assets/props/forest_large/forest_ancient_arch.png",
  "forest_magical_shrine": "./assets/region_assets/props/forest_large/forest_magical_shrine.png",
  "forest_enchanted_stump": "./assets/region_assets/props/forest_large/forest_enchanted_stump.png",
  "forest_vine_monolith": "./assets/region_assets/props/forest_large/forest_vine_monolith.png",
  "forest_luminous_flower_patch_large": "./assets/region_assets/props/forest_large/forest_luminous_flower_patch_large.png",
  "forest_magical_pond": "./assets/region_assets/props/forest_large/forest_magical_pond.png",
  "forest_portal_stone_circle": "./assets/region_assets/props/forest_large/forest_portal_stone_circle.png",
  "forest_glowing_mushroom_cluster": "./assets/region_assets/props/forest_small/forest_glowing_mushroom_cluster.png",
  "forest_lantern_plant": "./assets/region_assets/props/forest_small/forest_lantern_plant.png",
  "forest_small_rune_stone": "./assets/region_assets/props/forest_small/forest_small_rune_stone.png",
  "forest_enchanted_bush": "./assets/region_assets/props/forest_small/forest_enchanted_bush.png",
  "forest_fairy_signpost": "./assets/region_assets/props/forest_small/forest_fairy_signpost.png",
  "forest_vine_log": "./assets/region_assets/props/forest_small/forest_vine_log.png",
  "forest_crystal_plant": "./assets/region_assets/props/forest_small/forest_crystal_plant.png",
  "forest_floating_candle_altar": "./assets/region_assets/props/forest_small/forest_floating_candle_altar.png",
  "forest_spell_totem": "./assets/region_assets/props/forest_small/forest_spell_totem.png",
  "forest_magical_herb_patch": "./assets/region_assets/props/forest_small/forest_magical_herb_patch.png",
  "forest_fae_mailbox": "./assets/region_assets/props/forest_small/forest_fae_mailbox.png",
  "forest_luminous_root_cluster": "./assets/region_assets/props/forest_small/forest_luminous_root_cluster.png"
};

const REGION_TILE_IMAGE_PATHS = {
  "village": {
    "floor": [
      "./assets/region_assets/tiles/village/00_grass_var_a.png",
      "./assets/region_assets/tiles/village/01_grass_var_b.png",
      "./assets/region_assets/tiles/village/02_grass_var_c.png",
      "./assets/region_assets/tiles/village/03_grass_var_d.png",
      "./assets/region_assets/tiles/village/04_dirt_var_a.png",
      "./assets/region_assets/tiles/village/05_dirt_var_b.png",
      "./assets/region_assets/tiles/village/06_dirt_var_c.png",
      "./assets/region_assets/tiles/village/07_dirt_var_d.png",
      "./assets/region_assets/tiles/village/48_flowers_grass_tile.png",
      "./assets/region_assets/tiles/village/49_grass_tile.png",
      "./assets/region_assets/tiles/village/56_grass_tile.png",
      "./assets/region_assets/tiles/village/57_grass_tile.png"
    ],
    "floorAlt": [
      "./assets/region_assets/tiles/village/32_full_paved_tile.png",
      "./assets/region_assets/tiles/village/39_full_paved_tile_circular_pattern.png",
      "./assets/region_assets/tiles/village/40_wood_floorboard.png",
      "./assets/region_assets/tiles/village/41_wooden_planks.png",
      "./assets/region_assets/tiles/village/42_wood_floorboard_planks_north-south.png",
      "./assets/region_assets/tiles/village/43_wood_floorboard_other_pattern.png",
      "./assets/region_assets/tiles/village/50_hay_tile.png",
      "./assets/region_assets/tiles/village/51_old_planks_floorboard_mossy.png",
      "./assets/region_assets/tiles/village/52_dirt_tile_field.png",
      "./assets/region_assets/tiles/village/53_dirt_tile_field_with-plants.png",
      "./assets/region_assets/tiles/village/54_dirt_with_plants_field.png",
      "./assets/region_assets/tiles/village/55_wood_fence_field_north-south_east-side-alligned.png",
      "./assets/region_assets/tiles/village/58_dirt_tile.png",
      "./assets/region_assets/tiles/village/59_dirt_tile.png"
    ],
    "path": [
      "./assets/region_assets/tiles/village/08_path_horizontal.png",
      "./assets/region_assets/tiles/village/09_path_vertical.png",
      "./assets/region_assets/tiles/village/10_path_corner_a.png",
      "./assets/region_assets/tiles/village/11_path_corner_b.png",
      "./assets/region_assets/tiles/village/16_grass_dirt_road_east-west.png",
      "./assets/region_assets/tiles/village/17_grass_dirt_road_north-south.png",
      "./assets/region_assets/tiles/village/28_grass_dirt_road_south-north.png",
      "./assets/region_assets/tiles/village/29_grass_dirt_road_east_west.png",
      "./assets/region_assets/tiles/village/32_full_paved_tile.png",
      "./assets/region_assets/tiles/village/33_paved_road_east-west.png",
      "./assets/region_assets/tiles/village/34_paved_road_north-south.png",
      "./assets/region_assets/tiles/village/40_wood_floorboard.png",
      "./assets/region_assets/tiles/village/41_wooden_planks.png",
      "./assets/region_assets/tiles/village/42_wood_floorboard_planks_north-south.png",
      "./assets/region_assets/tiles/village/43_wood_floorboard_other_pattern.png",
      "./assets/region_assets/tiles/village/60_paved_road_east-to.grass_transition.png",
      "./assets/region_assets/tiles/village/61_paved_south_east_grass_northwest-corner.png"
    ],
    "wall": [
      "./assets/region_assets/tiles/village/44_wooden_fence_east-west.png",
      "./assets/region_assets/tiles/village/45_wood_fence_north_south.png",
      "./assets/region_assets/tiles/village/46_wood_fence_south_west_corner_L-shape.png",
      "./assets/region_assets/tiles/village/47_wood_fence_door_east-west.png",
      "./assets/region_assets/tiles/village/55_wood_fence_field_north-south_east-side-alligned.png"
    ],
    "water": [
      "./assets/region_assets/tiles/village/00_grass_var_a.png",
      "./assets/region_assets/tiles/village/01_grass_var_b.png",
      "./assets/region_assets/tiles/village/02_grass_var_c.png",
      "./assets/region_assets/tiles/village/03_grass_var_d.png"
    ]
  },
  "port": {
    "water": [
      "./assets/region_assets/tiles/port/00_deep_water_dark_a.png",
      "./assets/region_assets/tiles/port/01_deep_water_dark_b.png",
      "./assets/region_assets/tiles/port/02_deep_water_dark_c.png",
      "./assets/region_assets/tiles/port/03_deep_water_dark_d.png",
      "./assets/region_assets/tiles/port/04_deep_water_foam.png",
      "./assets/region_assets/tiles/port/05_shallow_water_a.png",
      "./assets/region_assets/tiles/port/06_shallow_reef_water_a.png",
      "./assets/region_assets/tiles/port/07_shallow_reef_water_b.png",
      "./assets/region_assets/tiles/port/08_shallow_water_foam_a.png",
      "./assets/region_assets/tiles/port/09_shallow_water_foam_b.png",
      "./assets/region_assets/tiles/port/10_shallow_water_green_a.png",
      "./assets/region_assets/tiles/port/11_deep_to_shallow_water.png",
      "./assets/region_assets/tiles/port/12_seaweed_water_edge_a.png",
      "./assets/region_assets/tiles/port/13_seaweed_water_edge_b.png",
      "./assets/region_assets/tiles/port/40_water_with_small_platform.png"
    ],
    "floor": [
      "./assets/region_assets/tiles/port/14_wet_sand_shore_a.png",
      "./assets/region_assets/tiles/port/15_wet_sand_shore_b.png",
      "./assets/region_assets/tiles/port/16_beach_water_edge_a.png",
      "./assets/region_assets/tiles/port/17_beach_water_edge_b.png",
      "./assets/region_assets/tiles/port/18_beach_water_edge_c.png",
      "./assets/region_assets/tiles/port/19_beach_corner_water_edge.png",
      "./assets/region_assets/tiles/port/56_seaweed_on_sand.png",
      "./assets/region_assets/tiles/port/57_shells_on_sand.png",
      "./assets/region_assets/tiles/port/58_tide_pool_sand.png",
      "./assets/region_assets/tiles/port/59_pebble_sand.png",
      "./assets/region_assets/tiles/port/60_wet_stone_puddles.png"
    ],
    "floorAlt": [
      "./assets/region_assets/tiles/port/20_stone_quay_plain.png",
      "./assets/region_assets/tiles/port/21_stone_quay_with_plank_edge.png",
      "./assets/region_assets/tiles/port/48_cargo_crate_floor.png",
      "./assets/region_assets/tiles/port/49_fish_crate_market_floor.png",
      "./assets/region_assets/tiles/port/50_barrels_and_cargo_crates.png",
      "./assets/region_assets/tiles/port/51_open_barrel_cargo.png",
      "./assets/region_assets/tiles/port/52_stone_quay_plain_b.png",
      "./assets/region_assets/tiles/port/53_circular_stone_quay.png",
      "./assets/region_assets/tiles/port/54_stone_quay_wood_edge.png",
      "./assets/region_assets/tiles/port/61_broken_stone_water_edge.png",
      "./assets/region_assets/tiles/port/62_dock_debris.png",
      "./assets/region_assets/tiles/port/63_plank_debris_floor.png"
    ],
    "path": [
      "./assets/region_assets/tiles/port/20_stone_quay_plain.png",
      "./assets/region_assets/tiles/port/21_stone_quay_with_plank_edge.png",
      "./assets/region_assets/tiles/port/22_wooden_dock_planks_horizontal.png",
      "./assets/region_assets/tiles/port/24_weathered_dock_planks_horizontal.png",
      "./assets/region_assets/tiles/port/25_vertical_wood_planks.png",
      "./assets/region_assets/tiles/port/26_dock_with_round_posts_horizontal.png",
      "./assets/region_assets/tiles/port/30_vertical_wood_dock.png",
      "./assets/region_assets/tiles/port/31_vertical_wood_dock_water_edge.png",
      "./assets/region_assets/tiles/port/32_dock_water_edge_horizontal.png",
      "./assets/region_assets/tiles/port/34_dock_edge_with_posts.png",
      "./assets/region_assets/tiles/port/36_dock_planks_plain.png",
      "./assets/region_assets/tiles/port/37_stone_quay_rope_edge.png",
      "./assets/region_assets/tiles/port/38_coiled_rope_on_dock.png",
      "./assets/region_assets/tiles/port/43_dock_post_plank_edge.png",
      "./assets/region_assets/tiles/port/55_worn_wood_plank_floor.png",
      "./assets/region_assets/tiles/port/63_plank_debris_floor.png"
    ],
    "wall": [
      "./assets/region_assets/tiles/port/20_stone_quay_plain.png",
      "./assets/region_assets/tiles/port/21_stone_quay_with_plank_edge.png",
      "./assets/region_assets/tiles/port/52_stone_quay_plain_b.png",
      "./assets/region_assets/tiles/port/53_circular_stone_quay.png",
      "./assets/region_assets/tiles/port/54_stone_quay_wood_edge.png"
    ]
  },
  "mine": {
    "floor": [
      "./assets/region_assets/tiles/mine/00_rocky_floor_a.png",
      "./assets/region_assets/tiles/mine/01_dark_gravel_floor.png",
      "./assets/region_assets/tiles/mine/02_cracked_stone_floor.png",
      "./assets/region_assets/tiles/mine/03_pebble_stone_floor.png",
      "./assets/region_assets/tiles/mine/08_dirt_cave_wall_edge.png",
      "./assets/region_assets/tiles/mine/31_stone_pile_floor.png",
      "./assets/region_assets/tiles/mine/32_lantern_light_floor.png",
      "./assets/region_assets/tiles/mine/37_light_stone_floor.png",
      "./assets/region_assets/tiles/mine/38_cracked_rock_detail.png",
      "./assets/region_assets/tiles/mine/39_dark_rock_detail.png",
      "./assets/region_assets/tiles/mine/54_mixed_mine_floor_a.png",
      "./assets/region_assets/tiles/mine/55_mixed_mine_floor_b.png",
      "./assets/region_assets/tiles/mine/56_green_ore_floor.png",
      "./assets/region_assets/tiles/mine/57_orange_ore_floor.png",
      "./assets/region_assets/tiles/mine/58_white_ore_floor.png",
      "./assets/region_assets/tiles/mine/59_blue_ore_floor.png"
    ],
    "floorAlt": [
      "./assets/region_assets/tiles/mine/04_cave_wall_top_a.png",
      "./assets/region_assets/tiles/mine/05_cave_wall_top_b.png",
      "./assets/region_assets/tiles/mine/06_cave_wall_corner_a.png",
      "./assets/region_assets/tiles/mine/07_cave_wall_corner_b.png",
      "./assets/region_assets/tiles/mine/10_cave_wall_round_corner_a.png",
      "./assets/region_assets/tiles/mine/11_cave_wall_round_corner_b.png",
      "./assets/region_assets/tiles/mine/40_green_crystal_detail.png",
      "./assets/region_assets/tiles/mine/41_purple_crystal_detail.png",
      "./assets/region_assets/tiles/mine/42_red_crystal_detail.png",
      "./assets/region_assets/tiles/mine/43_blue_crystal_detail.png",
      "./assets/region_assets/tiles/mine/44_white_ore_detail.png",
      "./assets/region_assets/tiles/mine/45_gold_ore_detail.png",
      "./assets/region_assets/tiles/mine/46_blue_crystal_floor_detail.png",
      "./assets/region_assets/tiles/mine/47_purple_crystal_floor_detail.png",
      "./assets/region_assets/tiles/mine/60_cracked_mine_wall_a.png",
      "./assets/region_assets/tiles/mine/61_gravel_mine_wall_b.png",
      "./assets/region_assets/tiles/mine/62_dark_mine_wall_c.png",
      "./assets/region_assets/tiles/mine/63_mossy_mine_wall_d.png"
    ],
    "path": [
      "./assets/region_assets/tiles/mine/12_wooden_support_floor.png",
      "./assets/region_assets/tiles/mine/13_rail_base_horizontal.png",
      "./assets/region_assets/tiles/mine/14_rail_base_vertical.png",
      "./assets/region_assets/tiles/mine/15_rail_curve_base.png",
      "./assets/region_assets/tiles/mine/16_rail_grid_base.png",
      "./assets/region_assets/tiles/mine/17_rail_cross_base.png",
      "./assets/region_assets/tiles/mine/18_rail_horizontal_broken.png",
      "./assets/region_assets/tiles/mine/19_rail_vertical_with_planks.png",
      "./assets/region_assets/tiles/mine/20_rail_corner_with_ore.png",
      "./assets/region_assets/tiles/mine/21_rail_corner_crystal.png",
      "./assets/region_assets/tiles/mine/22_ore_rocks_floor.png",
      "./assets/region_assets/tiles/mine/23_coal_patch_floor.png",
      "./assets/region_assets/tiles/mine/24_broken_rail_stones_a.png",
      "./assets/region_assets/tiles/mine/25_broken_rail_stones_b.png",
      "./assets/region_assets/tiles/mine/26_wood_plank_path_a.png",
      "./assets/region_assets/tiles/mine/27_lantern_wood_plank.png",
      "./assets/region_assets/tiles/mine/34_dirt_stone_transition.png",
      "./assets/region_assets/tiles/mine/35_stone_wood_transition.png",
      "./assets/region_assets/tiles/mine/36_gravel_stone_path.png",
      "./assets/region_assets/tiles/mine/50_rail_detail_blue.png",
      "./assets/region_assets/tiles/mine/51_rail_detail_light_blue.png",
      "./assets/region_assets/tiles/mine/52_support_detail_orange.png",
      "./assets/region_assets/tiles/mine/53_support_detail_gold.png"
    ],
    "wall": [
      "./assets/region_assets/tiles/mine/04_cave_wall_top_a.png",
      "./assets/region_assets/tiles/mine/05_cave_wall_top_b.png",
      "./assets/region_assets/tiles/mine/06_cave_wall_corner_a.png",
      "./assets/region_assets/tiles/mine/07_cave_wall_corner_b.png",
      "./assets/region_assets/tiles/mine/08_dirt_cave_wall_edge.png",
      "./assets/region_assets/tiles/mine/09_dark_cave_wall_edge.png",
      "./assets/region_assets/tiles/mine/10_cave_wall_round_corner_a.png",
      "./assets/region_assets/tiles/mine/11_cave_wall_round_corner_b.png",
      "./assets/region_assets/tiles/mine/60_cracked_mine_wall_a.png",
      "./assets/region_assets/tiles/mine/61_gravel_mine_wall_b.png",
      "./assets/region_assets/tiles/mine/62_dark_mine_wall_c.png",
      "./assets/region_assets/tiles/mine/63_mossy_mine_wall_d.png"
    ],
    "water": [
      "./assets/region_assets/tiles/mine/00_rocky_floor_a.png",
      "./assets/region_assets/tiles/mine/01_dark_gravel_floor.png",
      "./assets/region_assets/tiles/mine/02_cracked_stone_floor.png",
      "./assets/region_assets/tiles/mine/03_pebble_stone_floor.png"
    ]
  },
  "forest": {
    "floor": [
      "./assets/region_assets/tiles/forest/00_lush_grass_flowers_a.png",
      "./assets/region_assets/tiles/forest/01_dark_lush_grass_flowers.png",
      "./assets/region_assets/tiles/forest/02_mossy_grass_a.png",
      "./assets/region_assets/tiles/forest/03_magical_glow_grass.png",
      "./assets/region_assets/tiles/forest/19_white_flowers_grass.png",
      "./assets/region_assets/tiles/forest/20_pink_flowers_grass.png",
      "./assets/region_assets/tiles/forest/21_blue_flowers_grass.png",
      "./assets/region_assets/tiles/forest/22_orange_flowers_grass.png",
      "./assets/region_assets/tiles/forest/23_mixed_flowers_grass.png",
      "./assets/region_assets/tiles/forest/32_magical_leaf_ground.png",
      "./assets/region_assets/tiles/forest/33_enchanted_leaf_ground.png",
      "./assets/region_assets/tiles/forest/56_blue_magic_flame.png",
      "./assets/region_assets/tiles/forest/57_green_magic_symbol.png"
    ],
    "floorAlt": [
      "./assets/region_assets/tiles/forest/12_mossy_stone_plain.png",
      "./assets/region_assets/tiles/forest/13_mossy_stone_variation.png",
      "./assets/region_assets/tiles/forest/14_mossy_stone_rune.png",
      "./assets/region_assets/tiles/forest/15_mossy_stone_cross.png",
      "./assets/region_assets/tiles/forest/24_purple_mushrooms.png",
      "./assets/region_assets/tiles/forest/25_blue_mushrooms.png",
      "./assets/region_assets/tiles/forest/26_orange_glow_mushrooms.png",
      "./assets/region_assets/tiles/forest/27_cyan_crystal_cluster.png",
      "./assets/region_assets/tiles/forest/28_purple_crystal_cluster.png",
      "./assets/region_assets/tiles/forest/29_green_crystal_cluster.png",
      "./assets/region_assets/tiles/forest/30_blue_crystal_plant.png",
      "./assets/region_assets/tiles/forest/31_pink_crystal_plant.png",
      "./assets/region_assets/tiles/forest/34_root_stump_floor.png",
      "./assets/region_assets/tiles/forest/35_dark_soft_glow_floor.png",
      "./assets/region_assets/tiles/forest/36_root_tangle_floor.png",
      "./assets/region_assets/tiles/forest/37_vine_pattern_floor.png",
      "./assets/region_assets/tiles/forest/38_violet_flower_vines.png",
      "./assets/region_assets/tiles/forest/39_water_grass_edge.png",
      "./assets/region_assets/tiles/forest/46_glowing_waterfall_detail.png",
      "./assets/region_assets/tiles/forest/47_enchanted_waterfall_edge.png",
      "./assets/region_assets/tiles/forest/58_golden_magic_spiral.png",
      "./assets/region_assets/tiles/forest/59_pink_magic_sparks.png",
      "./assets/region_assets/tiles/forest/60_yellow_fireflies.png",
      "./assets/region_assets/tiles/forest/61_blue_butterfly_glow.png",
      "./assets/region_assets/tiles/forest/62_purple_magic_flowers.png",
      "./assets/region_assets/tiles/forest/63_cyan_portal_glow.png"
    ],
    "path": [
      "./assets/region_assets/tiles/forest/04_forest_path_vertical.png",
      "./assets/region_assets/tiles/forest/05_forest_path_horizontal.png",
      "./assets/region_assets/tiles/forest/06_forest_path_corner.png",
      "./assets/region_assets/tiles/forest/07_forest_path_t_junction.png",
      "./assets/region_assets/tiles/forest/08_forest_path_corner_b.png",
      "./assets/region_assets/tiles/forest/09_grass_path_transition_diagonal.png",
      "./assets/region_assets/tiles/forest/10_path_horizontal_b.png",
      "./assets/region_assets/tiles/forest/11_path_vertical_b.png",
      "./assets/region_assets/tiles/forest/16_root_ground_a.png",
      "./assets/region_assets/tiles/forest/17_leafy_root_ground.png",
      "./assets/region_assets/tiles/forest/18_magical_root_ground.png",
      "./assets/region_assets/tiles/forest/52_spiral_path_edge.png",
      "./assets/region_assets/tiles/forest/53_purple_path_rune.png"
    ],
    "water": [
      "./assets/region_assets/tiles/forest/40_forest_pond_a.png",
      "./assets/region_assets/tiles/forest/41_glowing_forest_pond.png",
      "./assets/region_assets/tiles/forest/42_magical_green_pool.png",
      "./assets/region_assets/tiles/forest/43_forest_water_edge.png",
      "./assets/region_assets/tiles/forest/44_root_water_detail.png",
      "./assets/region_assets/tiles/forest/45_root_water_edge.png",
      "./assets/region_assets/tiles/forest/46_glowing_waterfall_detail.png",
      "./assets/region_assets/tiles/forest/47_enchanted_waterfall_edge.png"
    ],
    "wall": [
      "./assets/region_assets/tiles/forest/12_mossy_stone_plain.png",
      "./assets/region_assets/tiles/forest/13_mossy_stone_variation.png",
      "./assets/region_assets/tiles/forest/14_mossy_stone_rune.png",
      "./assets/region_assets/tiles/forest/15_mossy_stone_cross.png",
      "./assets/region_assets/tiles/forest/48_spiral_stone_rune.png",
      "./assets/region_assets/tiles/forest/49_blue_circle_rune_stone.png",
      "./assets/region_assets/tiles/forest/50_triangle_rune_stone.png",
      "./assets/region_assets/tiles/forest/51_mossy_stone_tile.png",
      "./assets/region_assets/tiles/forest/54_moon_moss_edge.png",
      "./assets/region_assets/tiles/forest/55_mossy_stone_edge.png"
    ]
  }
};



const VILLAGE_TILE_PATHS = {
  grass: [
    "./assets/region_assets/tiles/village/00_grass_var_a.png",
    "./assets/region_assets/tiles/village/01_grass_var_b.png",
    "./assets/region_assets/tiles/village/02_grass_var_c.png",
    "./assets/region_assets/tiles/village/03_grass_var_d.png",
    "./assets/region_assets/tiles/village/56_grass_tile.png",
    "./assets/region_assets/tiles/village/57_grass_tile.png"
  ],
  dirt: [
    "./assets/region_assets/tiles/village/04_dirt_var_a.png",
    "./assets/region_assets/tiles/village/05_dirt_var_b.png",
    "./assets/region_assets/tiles/village/06_dirt_var_c.png",
    "./assets/region_assets/tiles/village/07_dirt_var_d.png"
  ],
  dirtPathH: "./assets/region_assets/tiles/village/08_path_horizontal.png",
  dirtPathV: "./assets/region_assets/tiles/village/09_path_vertical.png",
  dirtRoadH: "./assets/region_assets/tiles/village/29_grass_dirt_road_east_west.png",
  dirtRoadV: "./assets/region_assets/tiles/village/28_grass_dirt_road_south-north.png",
  pavedFull: "./assets/region_assets/tiles/village/32_full_paved_tile.png",
  pavedH: "./assets/region_assets/tiles/village/33_paved_road_east-west.png",
  pavedV: "./assets/region_assets/tiles/village/34_paved_road_north-south.png",
  pavedCircle: "./assets/region_assets/tiles/village/39_full_paved_tile_circular_pattern.png",
  woodA: "./assets/region_assets/tiles/village/40_wood_floorboard.png",
  woodB: "./assets/region_assets/tiles/village/41_wooden_planks.png",
  woodV: "./assets/region_assets/tiles/village/42_wood_floorboard_planks_north-south.png",
  fieldPlain: "./assets/region_assets/tiles/village/52_dirt_tile_field.png",
  fieldRows: "./assets/region_assets/tiles/village/53_dirt_tile_field_with-plants.png",
  fieldPlants: "./assets/region_assets/tiles/village/54_dirt_with_plants_field.png",
  fieldDirt: "./assets/region_assets/tiles/village/58_dirt_tile.png",
  hay: "./assets/region_assets/tiles/village/50_hay_tile.png",
  fenceH: "./assets/region_assets/tiles/village/44_wooden_fence_east-west.png",
  fenceV: "./assets/region_assets/tiles/village/45_wood_fence_north_south.png",
  fenceCorner: "./assets/region_assets/tiles/village/46_wood_fence_south_west_corner_L-shape.png",
  fenceGate: "./assets/region_assets/tiles/village/47_wood_fence_door_east-west.png",
  flowers: "./assets/region_assets/tiles/village/48_flowers_grass_tile.png"
};

const REGION_PORTAL_IMAGE_PATHS = {
  village: "./assets/region_assets/portals/portal_village.png",
  mine: "./assets/region_assets/portals/portal_mine.png",
  port: "./assets/region_assets/portals/portal_port.png",
  forest: "./assets/region_assets/portals/portal_forest.png"
};

const REGION_ENEMY_SHEET_PATHS = {
  village: "./assets/region_assets/enemies/village_bandit/walk.png",
  port: "./assets/region_assets/enemies/port_pirate/walk.png",
  mine: "./assets/region_assets/enemies/mine_goblin/walk.png",
  forest: "./assets/region_assets/enemies/forest_goblin/walk.png"
};

const MAIN_NPC_SPRITE_PATHS = {
  char_l1_ceo: "./assets/region_assets/npcs/main/marcus_vane.png",
  char_l1_elder: "./assets/region_assets/npcs/main/elara.png",
  char_l1_gov: "./assets/region_assets/npcs/main/prefet_morel.png"
};

const REGION_MAIN_NPC_SPRITE_PATHS = {
  village: "./assets/region_assets/npcs/main/maitre_village.png",
  mine: "./assets/region_assets/npcs/main/marcus_vane.png",
  forest: "./assets/region_assets/npcs/main/elara.png",
  port: "./assets/region_assets/npcs/main/prefet_morel.png"
};


const ZONE_CHIEF_IDLE_SHEETS = {
  village: "./assets/region_assets/npcs/main/processed_idle/village_chief_male_transparent.png",
  mine: "./assets/region_assets/npcs/main/processed_idle/mine_chief_male_transparent.png",
  forest: "./assets/region_assets/npcs/main/processed_idle/forrest_chief_female_transparent.png",
  port: "./assets/region_assets/npcs/main/processed_idle/port_chief_female_transparent.png"
};

const SHOP_INTERIOR_ASSETS = {
  shelfWeapons: "./assets/imagegen_generated/shop/components_v1/shop_component_03.png",
  shelfPotions: "./assets/imagegen_generated/shop/components_v1/shop_component_02.png",
  shelfGeneral: "./assets/imagegen_generated/shop/components_v1/shop_component_01.png",
  crates: "./assets/imagegen_generated/shop/components_v1/shop_component_04.png",
  barrels: "./assets/imagegen_generated/shop/components_v1/shop_component_05.png",
  armorStand: "./assets/imagegen_generated/shop/components_v1/shop_component_06.png",
  goldChest: "./assets/imagegen_generated/shop/components_v1/shop_component_08.png",
  redRug: "./assets/imagegen_generated/shop/components_v1/shop_component_09.png",
  ledger: "./assets/imagegen_generated/shop/components_v1/shop_component_10.png",
  lantern: "./assets/imagegen_generated/shop/components_v1/shop_component_11.png",
  forge: "./assets/imagegen_generated/shop/components_v1/shop_component_12.png",
  displayCounter: "./assets/imagegen_generated/shop/components_v1/shop_component_13.png",
  shopSign: "./assets/imagegen_generated/shop/components_v1/shop_component_14.png",
  anvil: "./assets/imagegen_generated/shop/components_v1/shop_component_15.png",
  sacks: "./assets/imagegen_generated/shop/components_v1/shop_component_16.png",
  workbench: "./assets/imagegen_generated/shop/components_v1/shop_component_17.png",
  woodFloorA: "./assets/imagegen_generated/shop/components_v1/shop_component_31.png",
  woodFloorB: "./assets/imagegen_generated/shop/components_v1/shop_component_32.png",
  woodFloorC: "./assets/imagegen_generated/shop/components_v1/shop_component_33.png",
  stoneFloorA: "./assets/imagegen_generated/shop/components_v1/shop_component_23.png",
  stoneFloorB: "./assets/imagegen_generated/shop/components_v1/shop_component_24.png",
  stoneFloorC: "./assets/imagegen_generated/shop/components_v1/shop_component_25.png",
  wallStraight: "./assets/imagegen_generated/shop/components_v1/shop_component_28.png",
  wallCornerA: "./assets/imagegen_generated/shop/components_v1/shop_component_29.png",
  wallCornerB: "./assets/imagegen_generated/shop/components_v1/shop_component_30.png",
  door: "./assets/imagegen_generated/shop/components_v1/shop_component_39.png",
  counterSmall: "./assets/imagegen_generated/shop/components_v1/shop_component_43.png",
  counterMid: "./assets/imagegen_generated/shop/components_v1/shop_component_45.png",
  counterLong: "./assets/imagegen_generated/shop/components_v1/shop_component_47.png",
  blacksmithIdle: "./assets/imagegen_generated/shop/blacksmith_v1/blacksmith_idle_6f_v1.png",
  blacksmithPortrait: "./assets/imagegen_generated/shop/blacksmith_v1/blacksmith_portrait_v1.png"
};

function getChiefNpcIdleSheetPath(region = null) {
  const type = region?.type || region?.id || "village";
  return ZONE_CHIEF_IDLE_SHEETS[type] || ZONE_CHIEF_IDLE_SHEETS.village;
}

function getMainNpcSpritePath(character = null, region = null) {
  if (character?.id && MAIN_NPC_SPRITE_PATHS[character.id]) return MAIN_NPC_SPRITE_PATHS[character.id];
  if (region?.type && REGION_MAIN_NPC_SPRITE_PATHS[region.type]) return REGION_MAIN_NPC_SPRITE_PATHS[region.type];
  return REGION_MAIN_NPC_SPRITE_PATHS.village;
}

function getRegionAssetKey(world = state.world) {
  return world?.region?.type || world?.regionId || "village";
}

function getRegionEnemySheetPath(regionIdOrType) {
  return REGION_ENEMY_SHEET_PATHS[regionIdOrType] || null;
}

function getRegionTilePath(world, tileType, tx, ty) {
  const regionTiles = REGION_TILE_IMAGE_PATHS[getRegionAssetKey(world)];
  const variants = regionTiles?.[tileType] || regionTiles?.floor;
  if (!variants || !variants.length) return null;
  const seed = Math.abs((tx * 73856093) ^ (ty * 19349663) ^ ((world?.levelNumber || 1) * 83492791));
  return variants[seed % variants.length];
}

function getRegionAssetPreloadPaths() {
  const tilePaths = Object.values(REGION_TILE_IMAGE_PATHS)
    .flatMap((entry) => Object.values(entry).flat());
  return [...new Set([
    ...Object.values(REGION_PROP_IMAGE_PATHS),
    ...tilePaths,
    ...Object.values(REGION_ENEMY_SHEET_PATHS),
    ...Object.values(REGION_PORTAL_IMAGE_PATHS),
    ...Object.values(VILLAGE_TILE_PATHS).flat(),
    ...Object.values(MAIN_NPC_SPRITE_PATHS),
    ...Object.values(REGION_MAIN_NPC_SPRITE_PATHS),
    ...Object.values(ZONE_CHIEF_IDLE_SHEETS),
    ...Object.values(SHOP_INTERIOR_ASSETS)
  ].filter(Boolean))];
}
// REGION_ASSETS_END

const LOCAL_SPRITE_PATHS = {
  player: {
    warrior: "./assets/sprites/player/player_warrior.png",
    mage: "./assets/sprites/player/player_mage.png",
    hunter: "./assets/sprites/player/player_hunter.png"
  },
  enemy: {
    raider: "./assets/sprites/enemies/enemy_raider.png",
    drone: "./assets/sprites/enemies/enemy_drone.png",
    juggernaut: "./assets/sprites/enemies/enemy_juggernaut.png",
    stalker: "./assets/sprites/enemies/enemy_stalker.png"
  },
  item: {
    healthPotion: "./assets/items_generated/health_potion.png",
    manaPotion: "./assets/items_generated/mana_potion.png",
    gold: "./assets/items/gold.svg",
    xp: "./assets/items_generated/xp_orb.png",
    rareOrb: "./assets/items_generated/rare_orb.png"
  }
};

const PLAYER_SHEET_ACTIONS = ["idle", "walk", "run", "attack_basic", "skill_1", "skill_2", "hurt", "death"];
const ENEMY_SHEET_ACTIONS = ["idle", "walk", "attack", "hurt", "death"];
const BOSS_SHEET_ACTIONS = ["idle", "walk", "attack", "hurt", "death"];
const SHEET_LAYOUT = { cols: 6, rows: 6 };
const USE_PLAYER_SPRITESHEETS = true;
const USE_PLAYER_FRAME_IMAGES = true;
const USE_BOSS_FRAME_IMAGES = true;
const USE_ENEMY_SPRITESHEETS = false;

const TUTORIAL_STEPS = [
  { title: "Se d\u00e9placer", body: "Utilise ZQSD ou les fl\u00e8ches pour marcher. Le h\u00e9ros garde maintenant la derni\u00e8re direction au repos.", keys: ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"], label: "Appuie sur une touche de d\u00e9placement" },
  { title: "Courir", body: "Maintiens MAJ pendant un d\u00e9placement pour courir. Cela consomme la stamina, qui revient apr\u00e8s une courte pause.", keys: ["ShiftLeft", "ShiftRight"], label: "Appuie sur MAJ" },
  { title: "Attaque de base", body: "Appuie sur ESPACE pour attaquer dans la direction regard\u00e9e. Les attaques physiques consomment de la stamina.", keys: ["Space"], label: "Appuie sur ESPACE" },
  { title: "Skill principal", body: "La touche F sert au premier skill de classe, mais il se débloque au niveau 3. Au début, utilise surtout ESPACE et ta barre rapide.", keys: ["KeyF"], label: "Appuie sur F" },
  { title: "Inventaire", body: "Appuie sur I pour ouvrir ton inventaire 6x7 et \u00e9quiper les objets trouv\u00e9s. Le tutoriel ne l\u2019ouvre pas ici, il v\u00e9rifie juste la touche.", keys: ["KeyI"], label: "Appuie sur I" },
  { title: "Interaction", body: "Appuie sur E pr\u00e8s d\u2019un marchand, d\u2019un conseiller ou de la porte finale. Les dialogues restent l\u2019histoire, pas tout le gameplay.", keys: ["KeyE"], label: "Appuie sur E" },
  { title: "Pause", body: "Appuie sur P pour ouvrir le menu pause pendant le jeu. Tu y gardes les contr\u00f4les musique.", keys: ["KeyP"], label: "Appuie sur P pour terminer le tutoriel" }
];

const EIGHT_DIRECTIONS = ["down", "downRight", "right", "upRight", "up", "upLeft", "left", "downLeft"];
const FRAME_DIRECTION_PATH = {
  down: "down",
  downRight: "down_right",
  right: "right",
  upRight: "up_right",
  up: "up",
  upLeft: "up_left",
  left: "left",
  downLeft: "down_left"
};
const EIGHT_DIRECTION_FRAME_SEQUENCE = [0, 1, 2, 3, 4, 5];
const WALK_FRAME_SEQUENCE = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1];
const WALK_FRAME_SEQUENCE_LONG = [0, 1, 2, 3, 4, 5, 6, 7];
const PLAYER_WALK_FRAME_COUNTS = { warrior: 6, mage: 8, hunter: 8 };
const COMBAT_DIRECTION_FRAME_SEQUENCE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const PLAYER_COMBAT_ACTIONS = new Set(["attack_basic", "skill_1", "skill_2"]);
const PLAYER_ACTION_VISUAL_DURATIONS = { attack_basic: 0.48, skill_1: 0.58, skill_2: 0.68 };
const EIGHT_DIRECTION_ROW_MAP = {
  down: 0,
  downRight: 1,
  right: 2,
  upRight: 3,
  up: 4,
  upLeft: 5,
  left: 6,
  downLeft: 7
};

function createEightDirectionFrames(frameSequence = EIGHT_DIRECTION_FRAME_SEQUENCE) {
  return {
    down: { row: 0, idle: 0, seq: frameSequence },
    downRight: { row: 1, idle: 0, seq: frameSequence },
    right: { row: 2, idle: 0, seq: frameSequence },
    upRight: { row: 3, idle: 0, seq: frameSequence },
    up: { row: 4, idle: 0, seq: frameSequence },
    upLeft: { row: 5, idle: 0, seq: frameSequence },
    left: { row: 6, idle: 0, seq: frameSequence },
    downLeft: { row: 7, idle: 0, seq: frameSequence }
  };
}

function createEightDirectionProfile(yAnchor = 0.9, frameSequence = EIGHT_DIRECTION_FRAME_SEQUENCE) {
  return {
    cols: frameSequence.length,
    rows: 8,
    yAnchor,
    directionFrames: createEightDirectionFrames(frameSequence),
    rowMap: EIGHT_DIRECTION_ROW_MAP,
    horizontalFrameSequence: frameSequence,
    verticalFrameSequence: frameSequence,
    mirrorLeft: false,
    trueDiagonals: true
  };
}

const PLAYER_SHEET_PROFILES = {
  warrior: createEightDirectionProfile(0.9),
  mage: createEightDirectionProfile(0.9),
  hunter: createEightDirectionProfile(0.9)
};

const PLAYER_COMBAT_SHEET_PROFILES = {
  warrior: createEightDirectionProfile(0.9, COMBAT_DIRECTION_FRAME_SEQUENCE),
  mage: createEightDirectionProfile(0.9, COMBAT_DIRECTION_FRAME_SEQUENCE),
  hunter: createEightDirectionProfile(0.9, COMBAT_DIRECTION_FRAME_SEQUENCE)
};

const SPRITE_ALPHA_BOUNDS_CACHE = new Map();
let spriteBoundsCanvas = null;
let spriteBoundsCtx = null;

function getSpriteAlphaBounds(img, sx = 0, sy = 0, sw = img?.width || 0, sh = img?.height || 0, cacheKey = null) {
  if (!img || sw <= 0 || sh <= 0) return null;
  const key = cacheKey || `${img.src || "inline"}:${sx}:${sy}:${sw}:${sh}`;
  if (SPRITE_ALPHA_BOUNDS_CACHE.has(key)) return SPRITE_ALPHA_BOUNDS_CACHE.get(key);
  if (!spriteBoundsCanvas) {
    spriteBoundsCanvas = document.createElement("canvas");
    spriteBoundsCtx = spriteBoundsCanvas.getContext("2d", { willReadFrequently: true });
  }
  const maxProbe = 160;
  const scale = Math.min(1, maxProbe / Math.max(sw, sh));
  const cw = Math.max(1, Math.ceil(sw * scale));
  const ch = Math.max(1, Math.ceil(sh * scale));
  spriteBoundsCanvas.width = cw;
  spriteBoundsCanvas.height = ch;
  spriteBoundsCtx.clearRect(0, 0, cw, ch);
  spriteBoundsCtx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
  let data;
  try {
    data = spriteBoundsCtx.getImageData(0, 0, cw, ch).data;
  } catch (error) {
    const fallback = { sx, sy, sw, sh };
    SPRITE_ALPHA_BOUNDS_CACHE.set(key, fallback);
    return fallback;
  }
  let minX = cw;
  let minY = ch;
  let maxX = -1;
  let maxY = -1;
  for (let py = 0; py < ch; py += 1) {
    for (let px = 0; px < cw; px += 1) {
      if (data[(py * cw + px) * 4 + 3] > 18) {
        if (px < minX) minX = px;
        if (py < minY) minY = py;
        if (px > maxX) maxX = px;
        if (py > maxY) maxY = py;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    const fallback = { sx, sy, sw, sh };
    SPRITE_ALPHA_BOUNDS_CACHE.set(key, fallback);
    return fallback;
  }
  const pad = 2 / Math.max(scale, 0.001);
  const bx = clamp(Math.floor(sx + minX / scale - pad), sx, sx + sw - 1);
  const by = clamp(Math.floor(sy + minY / scale - pad), sy, sy + sh - 1);
  const br = clamp(Math.ceil(sx + (maxX + 1) / scale + pad), bx + 1, sx + sw);
  const bb = clamp(Math.ceil(sy + (maxY + 1) / scale + pad), by + 1, sy + sh);
  const bounds = { sx: bx, sy: by, sw: br - bx, sh: bb - by };
  SPRITE_ALPHA_BOUNDS_CACHE.set(key, bounds);
  return bounds;
}

function drawNormalizedSpriteFrame(img, source, x, y, targetHeight, yAnchor, options = {}) {
  if (!img || !source || targetHeight <= 0) return false;
  const drawH = targetHeight;
  const drawW = typeof options.targetWidth === "number"
    ? options.targetWidth
    : drawH * (source.sw / Math.max(1, source.sh));
  const offsetX = options.offsetX || 0;
  const offsetY = options.offsetY || 0;
  ctx.save();
  ctx.translate(x + offsetX, y + offsetY);
  if (options.rotation) ctx.rotate(options.rotation);
  if (options.flipX) ctx.scale(-1, 1);
  ctx.drawImage(img, source.sx, source.sy, source.sw, source.sh, -drawW / 2, -drawH * yAnchor, drawW, drawH);
  ctx.restore();
  return true;
}

const BOSS_SHEET_PROFILE = createEightDirectionProfile(0.88);
function getPlayerSheetPath(classId, action) {
  if (PLAYER_COMBAT_ACTIONS.has(action)) {
    return `./assets/imagegen_generated/directional_combat_v3/${classId}/${action}/${classId}_${action}_8dir_10frame_sheet_v3.png`;
  }
  return `./assets/spritesheets/player/${classId}/${action}.png`;
}

function getEnemySheetPath(enemyId, action) {
  return `./assets/spritesheets/enemies/${enemyId}/${action}.png`;
}

function getBossSheetPath(levelId, action) {
  return `./assets/spritesheets/bosses/${levelId}/${action}.png`;
}

function getPlayerFramePath(classId, action, dir, frame) {
  const safeDir = FRAME_DIRECTION_PATH[dir] || "down";
  const safeAction = "walk";
  return `./assets/sprite_frames/player/${classId}/${safeAction}/${safeDir}/${String(frame).padStart(2, "0")}.png`;
}

function getPlayerWalkFrameCount(classId) {
  return PLAYER_WALK_FRAME_COUNTS[classId] || 6;
}

function getPlayerWalkFrameSequence(classId) {
  return getPlayerWalkFrameCount(classId) >= 8 ? WALK_FRAME_SEQUENCE_LONG : WALK_FRAME_SEQUENCE;
}

function getBossFramePath(levelId, action, dir, frame) {
  const safeDir = FRAME_DIRECTION_PATH[dir] || "down";
  return `./assets/sprite_frames/bosses/${levelId}/${action}/${safeDir}/${String(frame).padStart(2, "0")}.png`;
}

const NPC_NEUTRAL_SHEETS = {
  forest: [
    "./assets/spritesheets/npc_neutral/generated/shaman_female_walk.png",
    "./assets/spritesheets/npc_neutral/generated/shaman_male_walk.png"
  ],
  mine: [
    "./assets/spritesheets/npc_neutral/generated/mineur_femme_walk.png",
    "./assets/spritesheets/npc_neutral/generated/mineur_homme_walk.png"
  ],
  port: [
    "./assets/spritesheets/npc_neutral/generated/pecheur_femme_walk.png",
    "./assets/spritesheets/npc_neutral/generated/pecheur_homme_walk.png"
  ],
  default: [
    "./assets/spritesheets/npc_neutral/generated/shaman_female_walk.png",
    "./assets/spritesheets/npc_neutral/generated/pecheur_femme_walk.png"
  ]
};
function getNeutralWalkerSheetPaths(zoneType) {
  return NPC_NEUTRAL_SHEETS[zoneType] || NPC_NEUTRAL_SHEETS.default || [];
}

const LEVEL_REGION_CONFIGS = {
  level_1: {
    start: "village",
    requiredRegions: ["mine", "forest", "port"],
    regions: {
      village: {
        id: "village",
        label: "Village de Kymal",
        shortLabel: "Village",
        biome: "coast",
        type: "village",
        tilesW: 102,
        tilesH: 64,
        color: "#eab308",
        intro: "Le village attend ton arbitrage. Les routes menent a la mine, au port et a la forêt sacree.",
        master: {
          id: "master_l1_village",
          name: "Maitre Lior",
          role: "Hote du conseil",
          bio: "Il organise le conseil final et refuse de voter a la place du mediateur.",
          prompt: "Reviens me voir quand tu auras entendu les trois camps: travail local, forêt sacree et transition energetique."
        },
        portals: [
          { target: "mine", label: "Mine", color: "#f59e0b", x: 0.84, y: 0.48 },
          { target: "port", label: "Port", color: "#38bdf8", x: 0.50, y: 0.84 },
          { target: "blacksmith_shop", label: "Forgeron-Marchand", color: "#facc15", x: 0.27, y: 0.665, style: "door", alwaysLabel: true, labelYOffset: -150, arrival: { x: 0.50, y: 0.78 } }
        ],
        walkers: 9,
        enemies: 7
      },
      blacksmith_shop: {
        id: "blacksmith_shop",
        label: "Forge du village",
        shortLabel: "Forge",
        biome: "urban",
        type: "blacksmith_shop",
        tilesW: 32,
        tilesH: 22,
        color: "#facc15",
        intro: "La forge sent le charbon, le cuir et le métal chaud. Ici, tu prépares ton équipement avant les routes dangereuses.",
        palette: { floor: "#6b3f1d", floorAlt: "#475569", path: "#7c2d12", wall: "#1f2937", water: "#0e7490" },
        portals: [
          { target: "village", label: "Sortir", color: "#facc15", x: 0.50, y: 0.91, style: "door", arrival: { x: 0.27, y: 0.705 } }
        ],
        walkers: 0,
        enemies: 0
      },
      mine: {
        id: "mine",
        label: "Mine en construction",
        shortLabel: "Mine",
        biome: "forest",
        type: "mine",
        tilesW: 96,
        tilesH: 60,
        color: "#f97316",
        characterIndex: 0,
        questTitle: "Securiser la galerie du gisement",
        questMain: "Ecouter Marcus Vane sur le travail et l'urgence industrielle.",
        questOptional: "Repousser la menace dans la galerie pour aider les ouvriers.",
        values: ["travail", "urgence climatique", "responsabilite economique"],
        viewpoint: "La mine peut ramener du travail et fournir le lithium necessaire aux eoliennes. Refuser le projet peut condamner le village a l'immobilisme.",
        shortLine: "Ce chantier peut ramener du travail et donner au village un role dans la transition.",
        consequence: "Des familles gagnent un revenu, mais le sol de la forêt est ouvert et transforme.",
        counter: "Le travail compte, mais aucun salaire ne remplace facilement un sanctuaire perdu.",
        rewardHint: "Récompense: or, XP et objet rare adapté à ta classe.",
        portals: [
          { target: "village", label: "Village", color: "#eab308", x: 0.10, y: 0.52 },
          { target: "forest", label: "Foret", color: "#22c55e", x: 0.88, y: 0.36 }
        ],
        walkers: 5,
        enemies: 10
      },
      forest: {
        id: "forest",
        label: "Forêt enchantée",
        shortLabel: "Forêt",
        biome: "forest",
        type: "forest",
        tilesW: 100,
        tilesH: 66,
        color: "#22c55e",
        characterIndex: 1,
        questTitle: "Protéger le sanctuaire ancien",
        questMain: "Écouter Elara sur la valeur spirituelle et vivante de la forêt.",
        questOptional: "Calmer les créatures affolées près du sanctuaire.",
        values: ["patrimoine", "vivant", "irréversibilité"],
        viewpoint: "La forêt n'est pas seulement un décor: c'est une mémoire, un habitat et un lieu sacré que l'on ne reconstruit pas après coup.",
        shortLine: "Ils vont détruire une forêt que personne ne sait remplacer.",
        consequence: "Sauver la forêt préserve un monde vivant, mais peut retarder un projet énergétique attendu.",
        counter: "La protection du sacré ne suffit pas toujours à répondre aux besoins d'énergie et de travail.",
        rewardHint: "Récompense: or, XP et objet rare adapté à ta classe.",
        portals: [
          { target: "mine", label: "Mine", color: "#f59e0b", x: 0.10, y: 0.50 },
          { target: "village", label: "Village", color: "#eab308", x: 0.52, y: 0.88 }
        ],
        walkers: 6,
        enemies: 9
      },
      port: {
        id: "port",
        label: "Port des éoliennes",
        shortLabel: "Port",
        biome: "coast",
        type: "port",
        tilesW: 98,
        tilesH: 64,
        color: "#38bdf8",
        characterIndex: 2,
        questTitle: "Inspecter le quai des eoliennes",
        questMain: "Écouter le Préfet Morel sur l'énergie verte et la décision publique.",
        questOptional: "Degager la route des pieces d'eolienne au bord du quai.",
        values: ["transition energetique", "independance", "prudence publique"],
        viewpoint: "Les eoliennes peuvent etre un premier pas vers l'independance aux energies fossiles, meme si leur bilan n'est pas parfait.",
        shortLine: "Produire une energie plus verte peut etre imparfait, mais rester aux fossiles a aussi un cout.",
        consequence: "Le port gagne une mission collective, mais la promesse energetique reste incertaine.",
        counter: "Une solution verte imparfaite ne doit pas devenir une excuse pour ignorer les degats locaux.",
        rewardHint: "Récompense: or, XP et objet rare adapté à ta classe.",
        portals: [
          { target: "village", label: "Village", color: "#eab308", x: 0.50, y: 0.12 }
        ],
        walkers: 7,
        enemies: 8
      }
    }
  }
};

function getSceneRegionConfig(scene = state.currentScene) {
  return scene ? LEVEL_REGION_CONFIGS[scene.id] || null : null;
}

function getRegionDefinition(regionId, scene = state.currentScene) {
  const config = getSceneRegionConfig(scene);
  if (!config) return null;
  return config.regions[regionId] || config.regions[config.start] || null;
}

function getRequiredFactionRegions(scene = state.currentScene) {
  const config = getSceneRegionConfig(scene);
  return config ? config.requiredRegions || [] : [];
}


const AUDIO_PATHS = {
  uiClick: [
    "./assets/sounds/400 Sounds Pack/UI/select_1.wav",
    "./assets/sounds/400 Sounds Pack/Retro/menu_blip.wav",
    "./assets/sounds/ding menu aigu.wav"
  ],
  uiBackCancel: [
    "./assets/sounds/400 Sounds Pack/UI/cancel.wav",
    "./assets/sounds/400 Sounds Pack/UI/sci_fi_cancel.wav",
    "./assets/sounds/ding menu grave.wav"
  ],
  questAccepted: [
    "./assets/sounds/quest accepted.wav",
    "./assets/sounds/400 Sounds Pack/Musical Effects/8_bit_level_start.wav"
  ],
  questComplete: [
    "./assets/sounds/quest_complete.wav",
    "./assets/sounds/400 Sounds Pack/Musical Effects/8_bit_level_complete.wav"
  ],
  levelUp: [
    "./assets/sounds/lvl_up.wav",
    "./assets/sounds/level up.wav",
    "./assets/sounds/400 Sounds Pack/Retro/power_up.wav"
  ],
  rareItem: [
    "./assets/sounds/rare item.wav",
    "./assets/sounds/400 Sounds Pack/Items/gem_collect.wav"
  ],
  goldPickup: [
    "./assets/sounds/400 Sounds Pack/Items/coins_gather_quick.wav",
    "./assets/sounds/400 Sounds Pack/Items/coin_jingle_small.wav"
  ],
  itemPickup: [
    "./assets/sounds/400 Sounds Pack/Items/item_equip.wav",
    "./assets/sounds/400 Sounds Pack/Items/heart_collect.wav",
    "./assets/sounds/bubble pop.wav"
  ],
  itemUse: [
    "./assets/sounds/400 Sounds Pack/Items/heart_collect.wav",
    "./assets/sounds/400 Sounds Pack/Items/item_equip.wav",
    "./assets/sounds/bubble pop.wav"
  ],
  shopBuySell: [
    "./assets/sounds/400 Sounds Pack/Items/coins_gather_small.wav",
    "./assets/sounds/400 Sounds Pack/Items/coin_collect.wav"
  ],
  equipWeapon: [
    "./assets/sounds/400 Sounds Pack/Weapons/weapon_equip_short.wav",
    "./assets/sounds/400 Sounds Pack/Weapons/weapon_equip.wav"
  ],
  unequipWeapon: [
    "./assets/sounds/400 Sounds Pack/Weapons/weapon_unequip.wav"
  ],
  warriorSwing: [
    "./assets/sounds/400 Sounds Pack/Weapons/sword_slice.wav",
    "./assets/sounds/400 Sounds Pack/Weapons/sword_light.wav",
    "./assets/sounds/400 Sounds Pack/Other/whoosh_1.wav"
  ],
  warriorHit: [
    "./assets/sounds/400 Sounds Pack/Weapons/sword_clash.wav",
    "./assets/sounds/400 Sounds Pack/Weapons/sword_clash_2.wav"
  ],
  hunterShoot: [
    "./assets/sounds/400 Sounds Pack/Weapons/shot_muffled.wav",
    "./assets/sounds/400 Sounds Pack/Retro/throw.wav"
  ],
  hunterHit: [
    "./assets/sounds/400 Sounds Pack/Weapons/harsh_thud.wav",
    "./assets/sounds/400 Sounds Pack/Materials/cardboard_hit.wav"
  ],
  mageCast: [
    "./assets/sounds/hit_sort.wav",
    "./assets/sounds/400 Sounds Pack/Environment/air_burst.wav",
    "./assets/sounds/400 Sounds Pack/Retro/power_up_2.wav"
  ],
  mageImpact: [
    "./assets/sounds/400 Sounds Pack/Environment/fire_lighting.wav",
    "./assets/sounds/400 Sounds Pack/Retro/explosion_quick.wav",
    "./assets/sounds/400 Sounds Pack/Retro/explosion_small.wav"
  ],
  enemyHitLight: [
    "./assets/sounds/400 Sounds Pack/Combat and Gore/punch_2.wav",
    "./assets/sounds/400 Sounds Pack/Combat and Gore/kick.wav"
  ],
  enemyHitHeavy: [
    "./assets/sounds/400 Sounds Pack/Combat and Gore/crunch_quick.wav",
    "./assets/sounds/400 Sounds Pack/Combat and Gore/crunch_splat_2.wav"
  ],
  enemyDeath: [
    "./assets/sounds/400 Sounds Pack/Combat and Gore/splat_quick.wav",
    "./assets/sounds/400 Sounds Pack/Retro/hurt.wav"
  ],
  hitPlayer: [
    "./assets/sounds/400 Sounds Pack/Combat and Gore/slap.wav",
    "./assets/sounds/400 Sounds Pack/Combat and Gore/punch.wav",
    "./assets/sounds/400 Sounds Pack/Combat and Gore/punch_3.wav"
  ],
  doorWood: [
    "./assets/sounds/400 Sounds Pack/Environment/door_open.wav",
    "./assets/sounds/400 Sounds Pack/Environment/creaky_door_short.wav"
  ],
  doorIndustrial: [
    "./assets/sounds/400 Sounds Pack/Machines/industrial_door_open.wav",
    "./assets/sounds/400 Sounds Pack/Machines/industrial_door_close.wav"
  ],
  lockUnlock: [
    "./assets/sounds/400 Sounds Pack/Environment/lock_unlock.wav",
    "./assets/sounds/400 Sounds Pack/Environment/lock_lock.wav"
  ],
  hitEnemy: [
    "./assets/sounds/400 Sounds Pack/Combat and Gore/punch_2.wav",
    "./assets/sounds/400 Sounds Pack/Combat and Gore/kick.wav"
  ],
  enemyDead: [
    "./assets/sounds/400 Sounds Pack/Combat and Gore/splat_quick.wav",
    "./assets/sounds/400 Sounds Pack/Retro/hurt.wav"
  ]
};


const VILLAGE_START_MUSIC_PATH = "../assets/music/sunlight.mp3";
const MINE_START_MUSIC_PATH = "../assets/music/tension.mp3";
const REGION_START_MUSIC_PATHS = {
  mine: MINE_START_MUSIC_PATH
};

const MUSIC_PLAYLIST_PATHS = [
  "../assets/music/contemplation.mp3",
  "../assets/music/cosmic.mp3",
  "../assets/music/drift.mp3",
  "../assets/music/grove.mp3",
  "../assets/music/resolution.mp3",
  "../assets/music/sunlight.mp3",
  "../assets/music/tension.mp3",
  "../assets/music/thought.mp3",
  "../assets/music/uplifting.mp3"
];

const SFX_COOLDOWNS = {
  hitEnemy: 0.065,
  enemyHitLight: 0.065,
  enemyHitHeavy: 0.09,
  hitPlayer: 0.13,
  enemyDead: 0.09,
  enemyDeath: 0.09,
  itemUse: 0.08,
  itemPickup: 0.06,
  goldPickup: 0.06,
  warriorSwing: 0.12,
  hunterShoot: 0.12,
  mageCast: 0.12,
  uiClick: 0.05,
  uiBackCancel: 0.06
};


const INVENTORY_SIZE = 42;
const EQUIPMENT_SLOTS = ["necklace", "cape", "chest", "legs", "gloves", "weapon"];
const RARITIES = {
  common: { label: "Commun", color: "#8aa0ad", weight: 58, mult: 1 },
  magic: { label: "Magique", color: "#5db8ff", weight: 25, mult: 1.35 },
  rare: { label: "Rare", color: "#f6c445", weight: 12, mult: 1.75 },
  epic: { label: "Epique", color: "#c084fc", weight: 4, mult: 2.25 },
  legendary: { label: "Legendaire", color: "#fb923c", weight: 1, mult: 3 }
};
const SLOT_LABELS = { necklace: "Collier", cape: "Cape", chest: "Torse", legs: "Jambes", gloves: "Gants", weapon: "Arme" };
const CLASS_GEAR_NAMES = {
  warrior: { weapon: "Epee", chest: "Cuirasse", legs: "Jambieres", gloves: "Gantelets", cape: "Cape de garde", necklace: "Medaille" },
  mage: { weapon: "Baton", chest: "Robe", legs: "Bottes runiques", gloves: "Gants de canalisation", cape: "Cape astrale", necklace: "Amulette" },
  hunter: { weapon: "Arc", chest: "Tunique", legs: "Bottes de piste", gloves: "Gants d'archer", cape: "Cape de camouflage", necklace: "Talisman" }
};
const SLOT_STAT_FOCUS = {
  weapon: ["attack"], gloves: ["attack", "maxStamina"], chest: ["defense", "maxHp"],
  legs: ["defense", "maxStamina"], cape: ["maxMana", "defense"], necklace: ["maxMana", "attack"]
};
const ITEM_ICON_PATHS = {
  healthPotion: "./assets/items_generated/health_potion.png",
  manaPotion: "./assets/items_generated/mana_potion.png",
  gold: "./assets/items/gold.svg",
  xp: "./assets/items_generated/xp_orb.png",
  rareOrb: "./assets/items_generated/rare_orb.png"
};

const SHOP_OFFERS = [
  { id: "healthPotion", label: "Potion soin", desc: "Restaure 45% de la vie max.", kind: "healthPotion", price: 25, icon: ITEM_ICON_PATHS.healthPotion },
  { id: "manaPotion", label: "Potion mana", desc: "Restaure 55% du mana max.", kind: "manaPotion", price: 25, icon: ITEM_ICON_PATHS.manaPotion },
  { id: "weapon_magic", label: "Arme de classe", desc: "Arme magique adaptée à ta classe.", kind: "equipment", slot: "weapon", rarity: "magic", price: 95 },
  { id: "gloves_magic", label: "Gants de précision", desc: "Gants magiques pour améliorer attaque et ressources.", kind: "equipment", slot: "gloves", rarity: "magic", price: 82 },
  { id: "legs_magic", label: "Bottes renforcées", desc: "Protection mobile pour survivre aux routes dangereuses.", kind: "equipment", slot: "legs", rarity: "magic", price: 86 },
  { id: "chest_magic", label: "Protection de terrain", desc: "Pièce de torse magique pour survivre plus longtemps.", kind: "equipment", slot: "chest", rarity: "magic", price: 90 },
  { id: "cape_rare", label: "Cape de voyage", desc: "Cape rare pour les longues expéditions entre régions.", kind: "equipment", slot: "cape", rarity: "rare", price: 128 },
  { id: "necklace_rare", label: "Collier rare", desc: "Bijou rare utile pour les zones difficiles.", kind: "equipment", slot: "necklace", rarity: "rare", price: 145 }
];

const TALENT_ICON_ROOT = "./assets/imagegen_generated/talents";
const TALENT_DEFS = {
  warrior: [
    { id: "vigor", name: "Mur de garde", icon: `${TALENT_ICON_ROOT}/warrior/warrior_vigor.png`, max: 3, x: 1, y: 1, desc: "+12 vie et +1 defense par rang.", stats: { maxHp: 12, defense: 1 } },
    { id: "agility", name: "Charge stable", icon: `${TALENT_ICON_ROOT}/warrior/warrior_agility.png`, max: 2, x: 2, y: 1, desc: "+8 stamina et +4 vitesse par rang.", stats: { maxStamina: 8, speed: 4 } },
    { id: "focus", name: "Discipline", icon: `${TALENT_ICON_ROOT}/warrior/warrior_focus.png`, max: 2, x: 3, y: 1, desc: "+10 mana par rang pour les techniques avancees.", stats: { maxMana: 10 } },
    { id: "mastery", name: "Maitrise d'acier", icon: `${TALENT_ICON_ROOT}/warrior/warrior_mastery.png`, max: 4, x: 1, y: 2, requires: ["vigor"], desc: "+2 attaque par rang.", stats: { attack: 2 } },
    { id: "skill1", name: "Fente renforcee", icon: `${TALENT_ICON_ROOT}/warrior/warrior_skill1.png`, max: 3, x: 2, y: 2, levelReq: 3, requires: ["agility"], desc: "Ameliore l'attaque F: plus de degats et de controle.", skill: "skill1" },
    { id: "special", name: "Onde de bouclier", icon: `${TALENT_ICON_ROOT}/warrior/warrior_special.png`, max: 1, x: 3, y: 2, levelReq: 3, requires: ["focus"], desc: "Debloque l'attaque speciale R.", unlockSkill: "skill2" },
    { id: "staminaSurge", name: "Souffle de combat", icon: `${TALENT_ICON_ROOT}/warrior/warrior_stamina_surge.png`, max: 3, x: 1, y: 3, levelReq: 4, requires: ["mastery"], desc: "Reduit le cout en stamina des techniques.", passive: "staminaCost" },
    { id: "whirlwind", name: "Tourbillon de lames", icon: `${TALENT_ICON_ROOT}/warrior/warrior_whirlwind.png`, max: 2, x: 2, y: 3, levelReq: 5, requiresRank: { skill1: 2 }, desc: "F ajoute une onde circulaire autour du guerrier.", skill: "skill1" },
    { id: "cooldown", name: "Rythme martial", icon: `${TALENT_ICON_ROOT}/warrior/warrior_cooldown.png`, max: 3, x: 3, y: 3, levelReq: 5, requires: ["special"], desc: "Reduit les cooldowns des techniques.", passive: "cooldown" },
    { id: "ironSkin", name: "Peau d'acier", icon: `${TALENT_ICON_ROOT}/warrior/warrior_iron_skin.png`, max: 3, x: 1, y: 4, levelReq: 6, requires: ["staminaSurge"], desc: "+2 defense et +10 vie par rang.", stats: { defense: 2, maxHp: 10 } },
    { id: "lifesteal", name: "Riposte vitale", icon: `${TALENT_ICON_ROOT}/warrior/warrior_lifesteal.png`, max: 2, x: 3, y: 4, levelReq: 7, requires: ["cooldown"], desc: "Les techniques rendent un peu de vie si elles touchent.", passive: "lifesteal" },
    { id: "ultimate", name: "Tempete de lames", icon: `${TALENT_ICON_ROOT}/warrior/warrior_ultimate.png`, max: 1, x: 2, y: 5, levelReq: 9, requires: ["whirlwind", "ironSkin", "lifesteal"], desc: "R devient une grande tempete de lames autour de toi.", skill: "skill2" }
  ],
  mage: [
    { id: "focus", name: "Reservoir astral", icon: `${TALENT_ICON_ROOT}/mage/mage_focus.png`, max: 4, x: 1, y: 1, desc: "+14 mana par rang.", stats: { maxMana: 14 } },
    { id: "mastery", name: "Canalisation", icon: `${TALENT_ICON_ROOT}/mage/mage_mastery.png`, max: 4, x: 2, y: 1, desc: "+2 puissance magique par rang.", stats: { attack: 2 } },
    { id: "agility", name: "Pas aerien", icon: `${TALENT_ICON_ROOT}/mage/mage_agility.png`, max: 2, x: 3, y: 1, desc: "+5 vitesse par rang.", stats: { speed: 5 } },
    { id: "vigor", name: "Peau de rune", icon: `${TALENT_ICON_ROOT}/mage/mage_vigor.png`, max: 2, x: 1, y: 2, requires: ["focus"], desc: "+10 vie et +1 defense par rang.", stats: { maxHp: 10, defense: 1 } },
    { id: "skill1", name: "Orbe instable", icon: `${TALENT_ICON_ROOT}/mage/mage_skill1.png`, max: 3, x: 2, y: 2, levelReq: 3, requires: ["mastery"], desc: "Ameliore F: projectile plus fort et explosion plus large.", skill: "skill1" },
    { id: "special", name: "Nova arcanique", icon: `${TALENT_ICON_ROOT}/mage/mage_special.png`, max: 1, x: 3, y: 2, levelReq: 3, requires: ["agility"], desc: "Debloque le sort special R.", unlockSkill: "skill2" },
    { id: "manaRegen", name: "Source de mana", icon: `${TALENT_ICON_ROOT}/mage/mage_mana_regen.png`, max: 3, x: 1, y: 3, levelReq: 4, requires: ["vigor"], desc: "Reduit le cout en mana des sorts et accelere la regeneration.", passive: "manaCost" },
    { id: "fireball", name: "Boule de feu explosive", icon: `${TALENT_ICON_ROOT}/mage/mage_fireball.png`, max: 2, x: 2, y: 3, levelReq: 5, requiresRank: { skill1: 2 }, desc: "F devient une boule de feu qui explose.", skill: "skill1" },
    { id: "cooldown", name: "Horloge lunaire", icon: `${TALENT_ICON_ROOT}/mage/mage_cooldown.png`, max: 3, x: 3, y: 3, levelReq: 5, requires: ["special"], desc: "Reduit les cooldowns des sorts.", passive: "cooldown" },
    { id: "frostField", name: "Champ de givre", icon: `${TALENT_ICON_ROOT}/mage/mage_frost_field.png`, max: 2, x: 1, y: 4, levelReq: 6, requires: ["manaRegen"], desc: "R laisse une zone de givre qui repousse les ennemis.", skill: "skill2" },
    { id: "chainLightning", name: "Eclair en chaine", icon: `${TALENT_ICON_ROOT}/mage/mage_chain_lightning.png`, max: 2, x: 3, y: 4, levelReq: 7, requires: ["cooldown"], desc: "F frappe aussi les ennemis proches de l'impact.", skill: "skill1" },
    { id: "meteor", name: "Pluie de meteores", icon: `${TALENT_ICON_ROOT}/mage/mage_meteor.png`, max: 1, x: 2, y: 5, levelReq: 9, requires: ["fireball", "frostField", "chainLightning"], desc: "R invoque une zone de meteores devastatrice.", skill: "skill2" }
  ],
  hunter: [
    { id: "agility", name: "Piste rapide", icon: `${TALENT_ICON_ROOT}/hunter/hunter_agility.png`, max: 3, x: 1, y: 1, desc: "+6 vitesse et +6 stamina par rang.", stats: { speed: 6, maxStamina: 6 } },
    { id: "mastery", name: "Tir precis", icon: `${TALENT_ICON_ROOT}/hunter/hunter_mastery.png`, max: 4, x: 2, y: 1, desc: "+2 attaque par rang.", stats: { attack: 2 } },
    { id: "focus", name: "Concentration", icon: `${TALENT_ICON_ROOT}/hunter/hunter_focus.png`, max: 2, x: 3, y: 1, desc: "+10 mana par rang.", stats: { maxMana: 10 } },
    { id: "vigor", name: "Instinct de survie", icon: `${TALENT_ICON_ROOT}/hunter/hunter_vigor.png`, max: 2, x: 1, y: 2, requires: ["agility"], desc: "+12 vie par rang.", stats: { maxHp: 12 } },
    { id: "skill1", name: "Triple fleche", icon: `${TALENT_ICON_ROOT}/hunter/hunter_skill1.png`, max: 3, x: 2, y: 2, levelReq: 3, requires: ["mastery"], desc: "Ameliore F: salves plus dangereuses.", skill: "skill1" },
    { id: "special", name: "Roulade-lame", icon: `${TALENT_ICON_ROOT}/hunter/hunter_special.png`, max: 1, x: 3, y: 2, levelReq: 3, requires: ["focus"], desc: "Debloque l'attaque speciale R.", unlockSkill: "skill2" },
    { id: "shadowCloak", name: "Cape d'ombre", icon: `${TALENT_ICON_ROOT}/hunter/hunter_shadow_cloak.png`, max: 2, x: 1, y: 3, levelReq: 4, requires: ["vigor"], desc: "Rend R plus sur et augmente l'esquive temporaire.", skill: "skill2" },
    { id: "explosiveArrow", name: "Fleche explosive", icon: `${TALENT_ICON_ROOT}/hunter/hunter_explosive_arrow.png`, max: 2, x: 2, y: 3, levelReq: 5, requiresRank: { skill1: 2 }, desc: "La fleche centrale de F explose a l'impact.", skill: "skill1" },
    { id: "cooldown", name: "Vent du chasseur", icon: `${TALENT_ICON_ROOT}/hunter/hunter_cooldown.png`, max: 3, x: 3, y: 3, levelReq: 5, requires: ["special"], desc: "Reduit les cooldowns des techniques.", passive: "cooldown" },
    { id: "poisonArrow", name: "Pointe venimeuse", icon: `${TALENT_ICON_ROOT}/hunter/hunter_poison_arrow.png`, max: 2, x: 1, y: 4, levelReq: 6, requires: ["shadowCloak"], desc: "Les salves ajoutent une petite explosion de poison.", skill: "skill1" },
    { id: "arrowRain", name: "Pluie de fleches", icon: `${TALENT_ICON_ROOT}/hunter/hunter_arrow_rain.png`, max: 2, x: 3, y: 4, levelReq: 7, requires: ["cooldown"], desc: "R declenche une pluie de fleches dans la direction visee.", skill: "skill2" },
    { id: "ultimate", name: "Arc de tempete", icon: `${TALENT_ICON_ROOT}/hunter/hunter_ultimate.png`, max: 1, x: 2, y: 5, levelReq: 9, requires: ["explosiveArrow", "poisonArrow", "arrowRain"], desc: "R tire une fleche de tempete qui nettoie une zone.", skill: "skill2" }
  ]
};
const BIOME_ENEMY_LOADOUTS = {
  forest: ["stalker", "raider"], lab: ["drone", "stalker"], hospital: ["drone", "raider"],
  space: ["drone", "juggernaut"], coast: ["raider", "stalker"], urban: ["raider", "drone", "juggernaut"]
};
const BIOME_SKIN_COLORS = {
  forest: ["#65a30d", "#92400e", "#3f6212"],
  lab: ["#22d3ee", "#60a5fa", "#a3e635"],
  hospital: ["#e5e7eb", "#38bdf8", "#fca5a5"],
  space: ["#818cf8", "#a78bfa", "#22d3ee"],
  coast: ["#38bdf8", "#f59e0b", "#0ea5e9"],
  urban: ["#f97316", "#64748b", "#eab308"]
};

const DOM = {
  canvas: document.getElementById("gameCanvas"),
  miniMap: document.getElementById("miniMap"),
  classPanel: document.getElementById("class-panel"),
  classGrid: document.getElementById("class-grid"),
  avatarGrid: document.getElementById("avatar-grid"),
  startBtn: document.getElementById("start-btn"),
  hudScene: document.getElementById("hud-scene"),
  hudClass: document.getElementById("hud-class"),
  hudLevel: document.getElementById("hud-level"),
  hudGold: document.getElementById("hud-gold"),
  barHpFill: document.getElementById("bar-hp-fill"),
  barHpText: document.getElementById("bar-hp-text"),
  barStaminaFill: document.getElementById("bar-stamina-fill"),
  barStaminaText: document.getElementById("bar-stamina-text"),
  barManaFill: document.getElementById("bar-mana-fill"),
  barManaText: document.getElementById("bar-mana-text"),
  barXpFill: document.getElementById("bar-xp-fill"),
  barXpText: document.getElementById("bar-xp-text"),
  hotbar: document.getElementById("hotbar"),
  chatPanel: document.getElementById("chat-panel"),
  chatName: document.getElementById("chat-npc-name"),
  chatLog: document.getElementById("chat-log"),
  chatInput: document.getElementById("chat-input"),
  chatSend: document.getElementById("chat-send"),
  chatClose: document.getElementById("chat-close"),
  chatChoices: document.getElementById("chat-choices"),
  chatContext: document.getElementById("chat-context"),
  questPanel: document.getElementById("quest-panel"),
  questClose: document.getElementById("quest-close"),
  questList: document.getElementById("quest-list"),
  questLore: document.getElementById("quest-lore"),
  questTracker: document.getElementById("quest-tracker"),
  votePanel: document.getElementById("vote-panel"),
  voteDilemma: document.getElementById("vote-dilemma"),
  voteOptions: document.getElementById("vote-options"),
  voteJustification: document.getElementById("vote-justification"),
  voteCancel: document.getElementById("vote-cancel"),
  voteSubmit: document.getElementById("vote-submit"),
  pausePanel: document.getElementById("pause-panel"),
  toggleAudio: document.getElementById("toggle-audio"),
  musicPrev: document.getElementById("music-prev"),
  musicNext: document.getElementById("music-next"),
  musicNowPlaying: document.getElementById("music-now-playing"),
  musicVolume: document.getElementById("music-volume"),
  sfxVolume: document.getElementById("sfx-volume"),
  changeCharacter: document.getElementById("change-character"),
  merchantPanel: document.getElementById("merchant-panel"),
  merchantClose: document.getElementById("merchant-close"),
  merchantStock: document.getElementById("merchant-stock"),
  merchantSellList: document.getElementById("merchant-sell-list"),
  merchantGold: document.getElementById("merchant-gold"),
  buyPotion: document.getElementById("buy-potion"),
  buyManaPotion: document.getElementById("buy-mana-potion"),
  inventoryPanel: document.getElementById("inventory-panel"),
  inventoryClose: document.getElementById("inventory-close"),
  inventoryGrid: document.getElementById("inventory-grid"),
  inventoryDetails: document.getElementById("inventory-details"),
  itemTooltip: document.getElementById("item-tooltip"),
  inventoryStats: document.getElementById("inventory-stats"),
  inventoryTrash: document.getElementById("inventory-trash"),
  grimoirePanel: document.getElementById("grimoire-panel"),
  grimoireClose: document.getElementById("grimoire-close"),
  skillGrid: document.getElementById("skill-grid"),
  talentGrid: document.getElementById("talent-grid"),
  talentPoints: document.getElementById("talent-points"),
  inventoryPlayerPreview: document.getElementById("inventory-player-preview"),
  equipmentSlots: document.getElementById("equipment-slots"),
  guideButton: document.getElementById("guide-button"),
  guidePanel: document.getElementById("guide-panel"),
  guideClose: document.getElementById("guide-close"),
  guideText: document.getElementById("guide-text"),
  tutorialPanel: document.getElementById("tutorial-panel"),
  tutorialTitle: document.getElementById("tutorial-title"),
  tutorialBody: document.getElementById("tutorial-body"),
  tutorialAction: document.getElementById("tutorial-action"),
  tutorialProgress: document.getElementById("tutorial-progress"),
  tutorialSkip: document.getElementById("tutorial-skip")
};

const ctx = DOM.canvas.getContext("2d", { alpha: false });
const miniCtx = DOM.miniMap.getContext("2d", { alpha: false });

const state = {
  selectedClassId: "warrior",
  selectedHeroId: null,
  mode: "class",
  starting: false,
  readyToStart: false,
  paused: false,
  overlay: null,
  audioEnabled: true,
  musicEnabled: true,
  musicVolume: 0.42,
  sfxVolume: 0.5,
  musicStarted: false,
  player: null,
  world: null,
  currentScene: null,
  sceneOrder: [],
  scenes: {},
  sceneIndex: 0,
  currentRegion: null,
  personas: [],
  worldLore: null,
  keysDown: new Set(),
  tutorial: { active: false, step: 0 },
  hotbar: new Array(8).fill(null),
  notifications: [],
  chatNpc: null,
  history: [],
  camera: { x: 0, y: 0 },
  assets: {
    images: {},
    audio: {},
    bgm: null,
    musicPlaylist: [],
    musicIndex: -1,
    sfxLastPlayed: {}
  },
  selectedInventoryIndex: null,
  ui: { questTrackerMinimized: false, talentTutorialShown: false },
  quest: {
    talked: new Set(),
    seals: new Set(),
    challenges: {},
    regionProgress: {},
    journalEntries: [],
    acceptedQuests: {},
    trackedQuestId: null,
    rewarded: new Set(),
    voteUnlocked: false
  },
  lastTime: performance.now(),
  uid: 1
};

function uid(prefix) {
  const id = `${prefix}_${state.uid}`;
  state.uid += 1;
  return id;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function mojibakeScore(value) {
  const text = String(value || "");
  const suspectCodes = new Set([0x00c3, 0x00c2, 0x00e2, 0xfffd, 0x0192, 0x20ac, 0x2122]);
  let score = 0;
  for (const ch of text) {
    if (suspectCodes.has(ch.codePointAt(0))) score += 1;
  }
  return score;
}

const MOJIBAKE_CP1252 = new Map([
  [0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84], [0x2026, 0x85],
  [0x2020, 0x86], [0x2021, 0x87], [0x02c6, 0x88], [0x2030, 0x89], [0x0160, 0x8a],
  [0x2039, 0x8b], [0x0152, 0x8c], [0x017d, 0x8e], [0x2018, 0x91], [0x2019, 0x92],
  [0x201c, 0x93], [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02dc, 0x98], [0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b], [0x0153, 0x9c],
  [0x017e, 0x9e], [0x0178, 0x9f]
]);

function decodeMojibakeOnce(value) {
  const bytes = [];
  for (const ch of value) {
    const code = ch.codePointAt(0);
    if (code <= 0xff) bytes.push(code);
    else if (MOJIBAKE_CP1252.has(code)) bytes.push(MOJIBAKE_CP1252.get(code));
    else return value;
  }
  try {
    return new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(bytes));
  } catch (error) {
    return value;
  }
}

function fixText(input) {
  if (!input || typeof input !== "string") {
    return "";
  }
  let best = input;
  for (let i = 0; i < 4; i += 1) {
    if (!mojibakeScore(best)) break;
    const decoded = decodeMojibakeOnce(best);
    if (!decoded || decoded === best || mojibakeScore(decoded) > mojibakeScore(best)) break;
    best = decoded;
  }
  return best;
}

function repairStaticTextNodes() {
  if (!document.body) return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const repaired = fixText(node.nodeValue);
    if (repaired !== node.nodeValue) node.nodeValue = repaired;
  }
  for (const el of document.querySelectorAll("[placeholder],[title],[aria-label]")) {
    for (const attr of ["placeholder", "title", "aria-label"]) {
      if (!el.hasAttribute(attr)) continue;
      const repaired = fixText(el.getAttribute(attr));
      if (repaired !== el.getAttribute(attr)) el.setAttribute(attr, repaired);
    }
  }
}

function addNotification(text, ttl = 2.8, color = "#d9eef8") {
  state.notifications.push({ id: uid("note"), text: fixText(text), ttl, color });
}

function updateNotifications(dt) {
  for (const note of state.notifications) {
    note.ttl -= dt;
  }
  state.notifications = state.notifications.filter((note) => note.ttl > 0);
}

function loadImage(path) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    const separator = String(path).includes("?") ? "&" : "?";
    img.src = encodeURI(`${path}${separator}v=${ASSET_VERSION}`);
  });
}

function cloneAudio(src) {
  const audio = new Audio(encodeURI(src));
  audio.preload = "none";
  audio.volume = state.sfxVolume;
  return audio;
}

function pickAudioVariant(entry) {
  if (!entry) return null;
  if (!Array.isArray(entry)) return entry;
  if (!entry.length) return null;
  return entry[Math.floor(Math.random() * entry.length)];
}

function playTone(key) {
  if (!state.audioEnabled) {
    return;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return;
  }
  if (!state.assets.toneCtx) {
    state.assets.toneCtx = new AudioCtx();
  }
  const ctxTone = state.assets.toneCtx;
  const o = ctxTone.createOscillator();
  const g = ctxTone.createGain();
  const map = {
    hitEnemy: 420,
    hitPlayer: 180,
    enemyDead: 260,
    itemUse: 520,
    uiClick: 600
  };
  o.frequency.value = map[key] || 440;
  o.type = "triangle";
  g.gain.value = 0.05 * state.sfxVolume;
  o.connect(g);
  g.connect(ctxTone.destination);
  o.start();
  o.stop(ctxTone.currentTime + 0.1);
}

function playSfx(key, volume = 0.5) {
  if (!state.audioEnabled) {
    return;
  }

  const now = performance.now() / 1000;
  const minGap = SFX_COOLDOWNS[key] || 0;
  const last = state.assets.sfxLastPlayed[key] || -99;
  if (now - last < minGap) {
    return;
  }
  state.assets.sfxLastPlayed[key] = now;

  const audio = pickAudioVariant(state.assets.audio[key]);
  if (audio) {
    const instance = audio.cloneNode();
    instance.volume = clamp(volume * state.sfxVolume, 0, 1);
    try {
      instance.currentTime = 0;
    } catch (error) {
      // ignore currentTime reset errors for unsupported codecs
    }
    instance.play().catch(() => playTone(key));
    return;
  }
  playTone(key);
}

function getPlayerAttackSoundKey() {
  const classId = state.player?.classId;
  if (classId === "mage") return "mageCast";
  if (classId === "hunter") return "hunterShoot";
  return "warriorSwing";
}

function getPlayerImpactSoundKey(enemy) {
  if (enemy?.elite || enemy?.boss) return "enemyHitHeavy";
  const classId = state.player?.classId;
  if (classId === "mage") return "mageImpact";
  if (classId === "hunter") return "hunterHit";
  if (classId === "warrior") return "warriorHit";
  return "enemyHitLight";
}

function shuffleMusicPlaylist(preferredFirst = null) {
  const list = [...MUSIC_PLAYLIST_PATHS];
  const preferred = preferredFirst ? list.find((path) => path === preferredFirst) : null;
  const rest = preferred ? list.filter((path) => path !== preferred) : list;
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return preferred ? [preferred, ...rest] : rest;
}

function formatTrackName(path) {
  return String(path || "")
    .split("/")
    .pop()
    .replace(/\.mp3$/i, "")
    .replace(/[_-]+/g, " ")
    .trim();
}

function updateMusicUi() {
  if (DOM.toggleAudio) {
    DOM.toggleAudio.textContent = `Musique: ${state.musicEnabled ? "Pause" : "Lecture"}`;
  }
  if (DOM.musicVolume) DOM.musicVolume.value = Math.round(state.musicVolume * 100);
  if (DOM.sfxVolume) DOM.sfxVolume.value = Math.round(state.sfxVolume * 100);
  if (DOM.musicNowPlaying) {
    const playlist = state.assets.musicPlaylist || [];
    const currentPath = playlist[state.assets.musicIndex] || "";
    DOM.musicNowPlaying.textContent = currentPath
      ? `Lecture: ${formatTrackName(currentPath)}`
      : "Lecture: aucune piste";
  }
}

function setMusicVolume(value) {
  state.musicVolume = clamp(Number(value) / 100, 0, 1);
  if (state.assets.bgm) state.assets.bgm.volume = state.musicVolume;
  updateMusicUi();
}

function setSfxVolume(value) {
  state.sfxVolume = clamp(Number(value) / 100, 0, 1);
  updateMusicUi();
}

function ensureMusicPlaylist() {
  if (state.assets.musicPlaylist && state.assets.musicPlaylist.length) return;
  state.assets.musicPlaylist = shuffleMusicPlaylist(VILLAGE_START_MUSIC_PATH);
  state.assets.musicIndex = 0;
}

function stopCurrentMusic() {
  const bgm = state.assets.bgm;
  if (!bgm) return;
  bgm.pause();
  bgm.currentTime = 0;
}

function loadMusicTrack(index, autoplay = true) {
  ensureMusicPlaylist();
  const playlist = state.assets.musicPlaylist;
  if (!playlist.length) return;

  const normalized = ((index % playlist.length) + playlist.length) % playlist.length;
  state.assets.musicIndex = normalized;
  const path = playlist[normalized];

  if (state.assets.bgm) {
    state.assets.bgm.pause();
    state.assets.bgm.src = "";
  }

  const bgm = new Audio(path);
  bgm.preload = "auto";
  bgm.volume = state.musicVolume;
  bgm.addEventListener("ended", () => {
    if (state.musicEnabled) {
      playNextMusic(true);
    }
  });
  state.assets.bgm = bgm;
  updateMusicUi();

  if (autoplay && state.musicEnabled) {
    bgm.play().then(() => {
      state.musicStarted = true;
    }).catch(() => {});
  }
}

function ensureMusicPlayback() {
  if (!state.musicEnabled) {
    updateMusicUi();
    return;
  }

  ensureMusicPlaylist();
  if (!state.assets.bgm) {
    loadMusicTrack(state.assets.musicIndex >= 0 ? state.assets.musicIndex : 0, true);
    return;
  }

  state.assets.bgm.play().then(() => {
    state.musicStarted = true;
  }).catch(() => {});
  updateMusicUi();
}

function playNextMusic(reshuffleAtEnd = false) {
  ensureMusicPlaylist();
  if (reshuffleAtEnd && state.assets.musicIndex >= state.assets.musicPlaylist.length - 1) {
    state.assets.musicPlaylist = shuffleMusicPlaylist();
    state.assets.musicIndex = -1;
  }
  loadMusicTrack(state.assets.musicIndex + 1, true);
}

function playPreviousMusic() {
  ensureMusicPlaylist();
  loadMusicTrack(state.assets.musicIndex - 1, true);
}

function playRegionEntryMusic(regionId) {
  const preferredTrack = REGION_START_MUSIC_PATHS[regionId];
  if (!preferredTrack) return;
  ensureMusicPlaylist();
  const currentTrack = state.assets.musicPlaylist[state.assets.musicIndex];
  if (currentTrack === preferredTrack) return;
  state.assets.musicPlaylist = shuffleMusicPlaylist(preferredTrack);
  state.assets.musicIndex = 0;
  loadMusicTrack(0, state.musicEnabled);
}

function toggleMusicPlayback() {
  state.musicEnabled = !state.musicEnabled;
  if (state.musicEnabled) {
    ensureMusicPlayback();
  } else if (state.assets.bgm) {
    state.assets.bgm.pause();
  }
  updateMusicUi();
}

function primeMusicAutoplay() {
  const unlock = () => {
    ensureMusicPlayback();
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
  ensureMusicPlayback();
}


// Les textures sont appelées par la scène et la direction réellement visibles.
const pendingImages=new Map();
const usedImages=new Map();
let pixelBudget=0;
function getImage(path){
  if(!path)return null;
  if(Object.hasOwn(state.assets.images,path)){
    const img=state.assets.images[path];
    if(img){usedImages.delete(path);usedImages.set(path,performance.now());}
    return img;
  }
  if(!pendingImages.has(path)){
    const job=loadImage(path).then(img=>{
      pendingImages.delete(path);
      state.assets.images[path]=img;
      if(img){
        pixelBudget+=img.width*img.height;
        usedImages.set(path,performance.now());
        // Keep current frames, evict older decoded sheets on long trips.
        for(const [old,time] of usedImages){
          if(pixelBudget<24000000||time>performance.now()-4000)break;
          const gone=state.assets.images[old];
          pixelBudget-=gone.width*gone.height;
          usedImages.delete(old);
          delete state.assets.images[old];
        }
      }
    });
    pendingImages.set(path,job);
  }
  return null;
}
async function preloadAssets(){
  for(const cls of Object.values(CLASS_DEFS))getImage(cls.icon);
  for (const [key, paths] of Object.entries(AUDIO_PATHS)) {
    const list = Array.isArray(paths) ? paths : [paths];
    state.assets.audio[key] = list.map((path) => cloneAudio(path));
  }
}

function deriveBiome(themeRaw) {
  const theme = (themeRaw || "").toLowerCase();
  if (theme.includes("forest") || theme.includes("for") || theme.includes("wind") || theme.includes("tour")) return "forest";
  if (theme.includes("space") || theme.includes("mars") || theme.includes("digital") || theme.includes("cloud")) return "space";
  if (theme.includes("medical") || theme.includes("hospital") || theme.includes("clinic") || theme.includes("genetic")) return "hospital";
  if (theme.includes("justice") || theme.includes("media") || theme.includes("automation") || theme.includes("censor")) return "urban";
  if (theme.includes("lab") || theme.includes("ai") || theme.includes("art")) return "lab";
  if (theme.includes("island") || theme.includes("tourism") || theme.includes("coast")) return "coast";
  return "urban";
}

function fillTiles(world, tileType) {
  world.tileData.fill(tileType);
  if (world.tileOverrides) world.tileOverrides.fill(null);
}

function paintPatches(world, tileType, count, minSize, maxSize) {
  for (let i = 0; i < count; i += 1) {
    const sx = Math.floor(Math.random() * world.tilesW);
    const sy = Math.floor(Math.random() * world.tilesH);
    const rw = Math.floor(minSize + Math.random() * (maxSize - minSize + 1));
    const rh = Math.floor(minSize + Math.random() * (maxSize - minSize + 1));
    for (let y = sy; y < sy + rh; y += 1) {
      for (let x = sx; x < sx + rw; x += 1) {
        if (x >= 0 && x < world.tilesW && y >= 0 && y < world.tilesH) {
          world.tileData[y * world.tilesW + x] = tileType;
        }
      }
    }
  }
}

function paintRect(world, x, y, w, h, tileType) {
  const minTx = Math.floor(x / TILE_SIZE);
  const minTy = Math.floor(y / TILE_SIZE);
  const maxTx = Math.floor((x + w) / TILE_SIZE);
  const maxTy = Math.floor((y + h) / TILE_SIZE);
  for (let ty = minTy; ty <= maxTy; ty += 1) {
    for (let tx = minTx; tx <= maxTx; tx += 1) {
      if (tx >= 0 && tx < world.tilesW && ty >= 0 && ty < world.tilesH) {
        world.tileData[ty * world.tilesW + tx] = tileType;
      }
    }
  }
}

function paintRoad(world, from, to, widthTiles) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const steps = Math.max(1, Math.floor(Math.hypot(dx, dy) / (TILE_SIZE * 0.8)));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const px = from.x + dx * t;
    const py = from.y + dy * t;
    paintRect(world, px - (widthTiles * TILE_SIZE) / 2, py - (widthTiles * TILE_SIZE) / 2, widthTiles * TILE_SIZE, widthTiles * TILE_SIZE, "path");
  }
}


function chooseTileVisual(paths, world, tx, ty) {
  if (!paths) return null;
  if (!Array.isArray(paths)) return paths;
  if (!paths.length) return null;
  const seed = Math.abs((tx * 1103515245) ^ (ty * 12345) ^ ((world?.levelNumber || 1) * 2654435761));
  return paths[seed % paths.length];
}

function setTileVisual(world, tx, ty, tileType, visualPath = null) {
  if (tx < 0 || tx >= world.tilesW || ty < 0 || ty >= world.tilesH) return;
  const index = ty * world.tilesW + tx;
  world.tileData[index] = tileType;
  if (world.tileOverrides) world.tileOverrides[index] = visualPath;
}

function paintTileBlock(world, tx, ty, tw, th, tileType, visualPaths = null) {
  for (let yy = ty; yy < ty + th; yy += 1) {
    for (let xx = tx; xx < tx + tw; xx += 1) {
      setTileVisual(world, xx, yy, tileType, chooseTileVisual(visualPaths, world, xx, yy));
    }
  }
}

function paintVillageStraightPath(world, tx, ty, length, orientation, width = 3, style = "dirt") {
  const half = Math.floor(width / 2);
  const horizontal = orientation === "h";
  // A multi-tile street needs continuous paving. Banked road tiles already
  // contain both verges, so use them only on single-tile trails.
  const narrow = style === "paved"
    ? (horizontal ? VILLAGE_TILE_PATHS.pavedH : VILLAGE_TILE_PATHS.pavedV)
    : (horizontal ? VILLAGE_TILE_PATHS.dirtRoadH : VILLAGE_TILE_PATHS.dirtRoadV);
  const wide = style === "paved" ? VILLAGE_TILE_PATHS.pavedFull : VILLAGE_TILE_PATHS.dirtPathH;
  for (let i = 0; i < length; i += 1) {
    for (let o = -half; o < width - half; o += 1) {
      const px = horizontal ? tx + i : tx + o;
      const py = horizontal ? ty + o : ty + i;
      const path = width === 1 ? narrow : wide;
      setTileVisual(world, px, py, "path", path);
    }
  }
}

function paintVillagePlaza(world, tx, ty, tw, th) {
  for (let yy = ty; yy < ty + th; yy += 1) {
    for (let xx = tx; xx < tx + tw; xx += 1) {
      const ornamental = (xx - tx === 1 || xx - tx === tw - 2) && (yy - ty === 1 || yy - ty === th - 2);
      setTileVisual(world, xx, yy, "path", ornamental ? VILLAGE_TILE_PATHS.pavedCircle : VILLAGE_TILE_PATHS.pavedFull);
    }
  }
}

function paintVillageWoodDeck(world, tx, ty, tw, th, variant = "woodA") {
  const visual = VILLAGE_TILE_PATHS[variant] || VILLAGE_TILE_PATHS.woodA;
  paintTileBlock(world, tx, ty, tw, th, "path", visual);
}

function paintVillageGarden(world, tx, ty, tw, th) {
  for (let yy = ty; yy < ty + th; yy += 1) {
    for (let xx = tx; xx < tx + tw; xx += 1) {
      const top = yy === ty;
      const bottom = yy === ty + th - 1;
      const left = xx === tx;
      const right = xx === tx + tw - 1;
      const gate = bottom && Math.abs(xx - (tx + Math.floor(tw / 2))) <= 1;
      if (gate) {
        setTileVisual(world, xx, yy, "floorAlt", VILLAGE_TILE_PATHS.fenceGate);
      } else if ((top || bottom) && (left || right)) {
        setTileVisual(world, xx, yy, "floorAlt", VILLAGE_TILE_PATHS.fenceCorner);
      } else if (top || bottom) {
        setTileVisual(world, xx, yy, "floorAlt", VILLAGE_TILE_PATHS.fenceH);
      } else if (left || right) {
        setTileVisual(world, xx, yy, "floorAlt", VILLAGE_TILE_PATHS.fenceV);
      } else {
        const rowPattern = (yy - ty) % 3;
        const visual = rowPattern === 0 ? VILLAGE_TILE_PATHS.fieldRows : rowPattern === 1 ? VILLAGE_TILE_PATHS.fieldPlants : VILLAGE_TILE_PATHS.fieldPlain;
        setTileVisual(world, xx, yy, "floorAlt", visual);
      }
    }
  }
}

function buildVillageTileLayout(world) {
  paintTileBlock(world, 0, 0, world.tilesW, world.tilesH, "floor", VILLAGE_TILE_PATHS.grass);
  const cx = Math.floor(world.tilesW * 0.50);
  const cy = Math.floor(world.tilesH * 0.48);

  paintVillageStraightPath(world, 5, cy + 2, world.tilesW - 10, "h", 3, "dirt");
  paintVillageStraightPath(world, cx, 7, world.tilesH - 13, "v", 3, "dirt");
  paintVillageStraightPath(world, 13, cy + 12, 26, "h", 2, "dirt");
  paintVillageStraightPath(world, cx + 15, cy - 12, 23, "h", 2, "dirt");

  paintVillageStraightPath(world, cx - 19, cy - 9, 39, "h", 2, "paved");
  paintVillageStraightPath(world, cx - 10, cy - 20, 24, "v", 2, "paved");
  paintVillageStraightPath(world, cx + 13, cy - 6, 25, "v", 2, "paved");
  paintVillagePlaza(world, cx - 7, cy - 5, 14, 10);

  paintVillageWoodDeck(world, 18, 12, 9, 5, "woodA");
  paintVillageWoodDeck(world, 33, 9, 9, 5, "woodA");
  paintVillageWoodDeck(world, 60, 10, 10, 5, "woodB");
  paintVillageWoodDeck(world, 21, 34, 10, 6, "woodA");
  paintVillageWoodDeck(world, 60, 34, 11, 6, "woodB");
  paintVillageWoodDeck(world, 75, 36, 8, 5, "woodV");

  paintVillageGarden(world, 73, 42, 12, 8);
  paintVillageGarden(world, 8, 36, 11, 8);
  paintVillageGarden(world, 9, 16, 9, 7);
  paintTileBlock(world, 4, 44, 7, 5, "floorAlt", VILLAGE_TILE_PATHS.hay);
  paintTileBlock(world, 69, 18, 8, 4, "floor", VILLAGE_TILE_PATHS.flowers);
}


const MINE_LAYOUT_TILES = {
  floor: [
    "./assets/region_assets/tiles/mine/00_rocky_floor_a.png",
    "./assets/region_assets/tiles/mine/01_dark_gravel_floor.png",
    "./assets/region_assets/tiles/mine/02_cracked_stone_floor.png",
    "./assets/region_assets/tiles/mine/03_pebble_stone_floor.png",
    "./assets/region_assets/tiles/mine/54_mixed_mine_floor_a.png",
    "./assets/region_assets/tiles/mine/55_mixed_mine_floor_b.png"
  ],
  dirt: [
    "./assets/region_assets/tiles/mine/34_dirt_stone_transition.png",
    "./assets/region_assets/tiles/mine/36_gravel_stone_path.png",
    "./assets/region_assets/tiles/mine/37_light_stone_floor.png"
  ],
  wall: [
    "./assets/region_assets/tiles/mine/04_cave_wall_top_a.png",
    "./assets/region_assets/tiles/mine/05_cave_wall_top_b.png",
    "./assets/region_assets/tiles/mine/60_cracked_mine_wall_a.png",
    "./assets/region_assets/tiles/mine/61_gravel_mine_wall_b.png",
    "./assets/region_assets/tiles/mine/62_dark_mine_wall_c.png"
  ],
  railH: "./assets/region_assets/tiles/mine/13_rail_base_horizontal.png",
  railV: "./assets/region_assets/tiles/mine/14_rail_base_vertical.png",
  railCross: "./assets/region_assets/tiles/mine/17_rail_cross_base.png",
  railBroken: "./assets/region_assets/tiles/mine/18_rail_horizontal_broken.png",
  planks: "./assets/region_assets/tiles/mine/26_wood_plank_path_a.png",
  lantern: "./assets/region_assets/tiles/mine/32_lantern_light_floor.png",
  ore: [
    "./assets/region_assets/tiles/mine/40_green_crystal_detail.png",
    "./assets/region_assets/tiles/mine/41_purple_crystal_detail.png",
    "./assets/region_assets/tiles/mine/44_white_ore_detail.png",
    "./assets/region_assets/tiles/mine/45_gold_ore_detail.png",
    "./assets/region_assets/tiles/mine/56_green_ore_floor.png",
    "./assets/region_assets/tiles/mine/57_orange_ore_floor.png",
    "./assets/region_assets/tiles/mine/59_blue_ore_floor.png"
  ]
};

const PORT_LAYOUT_TILES = {
  water: [
    "./assets/region_assets/tiles/port/00_deep_water_dark_a.png",
    "./assets/region_assets/tiles/port/01_deep_water_dark_b.png",
    "./assets/region_assets/tiles/port/02_deep_water_dark_c.png",
    "./assets/region_assets/tiles/port/03_deep_water_dark_d.png"
  ],
  shallow: [
    "./assets/region_assets/tiles/port/05_shallow_water_a.png",
    "./assets/region_assets/tiles/port/06_shallow_reef_water_a.png",
    "./assets/region_assets/tiles/port/08_shallow_water_foam_a.png",
    "./assets/region_assets/tiles/port/11_deep_to_shallow_water.png"
  ],
  sand: [
    "./assets/region_assets/tiles/port/14_wet_sand_shore_a.png",
    "./assets/region_assets/tiles/port/15_wet_sand_shore_b.png",
    "./assets/region_assets/tiles/port/56_seaweed_on_sand.png",
    "./assets/region_assets/tiles/port/57_shells_on_sand.png",
    "./assets/region_assets/tiles/port/59_pebble_sand.png"
  ],
  stone: [
    "./assets/region_assets/tiles/port/20_stone_quay_plain.png",
    "./assets/region_assets/tiles/port/52_stone_quay_plain_b.png",
    "./assets/region_assets/tiles/port/54_stone_quay_wood_edge.png"
  ],
  dockH: "./assets/region_assets/tiles/port/22_wooden_dock_planks_horizontal.png",
  dockHAlt: "./assets/region_assets/tiles/port/24_weathered_dock_planks_horizontal.png",
  dockV: "./assets/region_assets/tiles/port/25_vertical_wood_planks.png",
  dockVAlt: "./assets/region_assets/tiles/port/30_vertical_wood_dock.png",
  dockPostH: "./assets/region_assets/tiles/port/26_dock_with_round_posts_horizontal.png",
  dockPostV: "./assets/region_assets/tiles/port/29_mooring_posts_vertical.png",
  cargo: [
    "./assets/region_assets/tiles/port/48_cargo_crate_floor.png",
    "./assets/region_assets/tiles/port/49_fish_crate_market_floor.png",
    "./assets/region_assets/tiles/port/50_barrels_and_cargo_crates.png",
    "./assets/region_assets/tiles/port/55_worn_wood_plank_floor.png"
  ]
};

const FOREST_LAYOUT_TILES = {
  grass: [
    "./assets/region_assets/tiles/forest/00_lush_grass_flowers_a.png",
    "./assets/region_assets/tiles/forest/01_dark_lush_grass_flowers.png",
    "./assets/region_assets/tiles/forest/02_mossy_grass_a.png",
    "./assets/region_assets/tiles/forest/03_magical_glow_grass.png"
  ],
  flowers: [
    "./assets/region_assets/tiles/forest/19_white_flowers_grass.png",
    "./assets/region_assets/tiles/forest/20_pink_flowers_grass.png",
    "./assets/region_assets/tiles/forest/21_blue_flowers_grass.png",
    "./assets/region_assets/tiles/forest/23_mixed_flowers_grass.png",
    "./assets/region_assets/tiles/forest/62_purple_magic_flowers.png"
  ],
  moss: [
    "./assets/region_assets/tiles/forest/12_mossy_stone_plain.png",
    "./assets/region_assets/tiles/forest/13_mossy_stone_variation.png",
    "./assets/region_assets/tiles/forest/14_mossy_stone_rune.png",
    "./assets/region_assets/tiles/forest/15_mossy_stone_cross.png"
  ],
  roots: [
    "./assets/region_assets/tiles/forest/16_root_ground_a.png",
    "./assets/region_assets/tiles/forest/17_leafy_root_ground.png",
    "./assets/region_assets/tiles/forest/18_magical_root_ground.png",
    "./assets/region_assets/tiles/forest/36_root_tangle_floor.png"
  ],
  pathH: "./assets/region_assets/tiles/forest/05_forest_path_horizontal.png",
  pathHAlt: "./assets/region_assets/tiles/forest/10_path_horizontal_b.png",
  pathV: "./assets/region_assets/tiles/forest/04_forest_path_vertical.png",
  pathVAlt: "./assets/region_assets/tiles/forest/11_path_vertical_b.png",
  pathT: "./assets/region_assets/tiles/forest/07_forest_path_t_junction.png",
  pond: [
    "./assets/region_assets/tiles/forest/40_forest_pond_a.png",
    "./assets/region_assets/tiles/forest/41_glowing_forest_pond.png",
    "./assets/region_assets/tiles/forest/42_magical_green_pool.png"
  ],
  glow: [
    "./assets/region_assets/tiles/forest/56_blue_magic_flame.png",
    "./assets/region_assets/tiles/forest/57_green_magic_symbol.png",
    "./assets/region_assets/tiles/forest/58_golden_magic_spiral.png",
    "./assets/region_assets/tiles/forest/63_cyan_portal_glow.png"
  ]
};

function tileCenterX(tx) { return (tx + 0.5) * TILE_SIZE; }
function tileCenterY(ty) { return (ty + 0.5) * TILE_SIZE; }

function addTileObstacleRect(world, tx, ty, tw, th, kind = "tile-block") {
  world.obstacles.push({ x: tx * TILE_SIZE, y: ty * TILE_SIZE, w: tw * TILE_SIZE, h: th * TILE_SIZE, kind, soft: false });
}

function paintRegionalStraightPath(world, tx, ty, length, orientation, width, tileType, visualA, visualB = null) {
  const horizontal = orientation === "h";
  const half = Math.floor(width / 2);
  for (let i = 0; i < length; i += 1) {
    for (let o = -half; o <= half; o += 1) {
      const px = horizontal ? tx + i : tx + o;
      const py = horizontal ? ty + o : ty + i;
      const visual = (visualB && Math.abs(o) === half) ? visualB : visualA;
      setTileVisual(world, px, py, tileType, chooseTileVisual(visual, world, px, py));
    }
  }
}

function placeRegionalProp(world, kind, tx, ty, w, h, options = {}) {
  addPlacedProp(world, kind, tileCenterX(tx), tileCenterY(ty), w, h, options);
}

function buildMineTileLayout(world) {
  const left = 4;
  const top = 5;
  const right = world.tilesW - 5;
  const bottom = world.tilesH - 6;
  const roomW = right - left;
  const roomH = bottom - top;
  paintTileBlock(world, 0, 0, world.tilesW, world.tilesH, "wall", MINE_LAYOUT_TILES.wall);
  paintTileBlock(world, left, top, roomW, roomH, "floor", MINE_LAYOUT_TILES.floor);
  paintTileBlock(world, left + 5, top + 6, Math.floor(roomW * 0.72), Math.floor(roomH * 0.50), "floorAlt", MINE_LAYOUT_TILES.dirt);
  paintTileBlock(world, left + 17, bottom - 8, Math.floor(roomW * 0.38), 4, "floor", MINE_LAYOUT_TILES.floor);
  paintTileBlock(world, right - 13, top + 3, 9, 8, "floorAlt", MINE_LAYOUT_TILES.ore);
  paintTileBlock(world, left + 4, bottom - 9, 9, 5, "floorAlt", MINE_LAYOUT_TILES.ore);
  paintTileBlock(world, Math.floor(world.tilesW * 0.48), top + 3, 8, 4, "floorAlt", MINE_LAYOUT_TILES.ore);

  addTileObstacleRect(world, 0, 0, world.tilesW, 4, "mine-wall");
  addTileObstacleRect(world, 0, world.tilesH - 4, world.tilesW, 4, "mine-wall");
  addTileObstacleRect(world, 0, 0, 3, world.tilesH, "mine-wall");
  addTileObstacleRect(world, world.tilesW - 3, 0, 3, world.tilesH, "mine-wall");
  addTileObstacleRect(world, left, top - 1, roomW, 1, "mine-wall");
  addTileObstacleRect(world, left, bottom, roomW, 1, "mine-wall");
  addTileObstacleRect(world, left, top, 1, roomH, "mine-wall");
  addTileObstacleRect(world, right, top, 1, roomH, "mine-wall");

  const railY = top + Math.floor(roomH * 0.55);
  const railX = left + Math.floor(roomW * 0.58);
  paintRegionalStraightPath(world, left + 5, railY, roomW - 13, "h", 1, "path", MINE_LAYOUT_TILES.railH);
  paintRegionalStraightPath(world, railX, top + 5, roomH - 12, "v", 1, "path", MINE_LAYOUT_TILES.railV);
  paintRegionalStraightPath(world, left + 24, top + 9, 20, "h", 1, "path", MINE_LAYOUT_TILES.railH);
  setTileVisual(world, railX, railY, "path", MINE_LAYOUT_TILES.railCross);
  setTileVisual(world, left + 16, railY, "path", MINE_LAYOUT_TILES.railBroken);
  paintRegionalStraightPath(world, left + 8, railY + 2, 16, "h", 3, "path", MINE_LAYOUT_TILES.planks);
  paintRegionalStraightPath(world, right - 13, top + 13, 12, "v", 2, "path", MINE_LAYOUT_TILES.planks);
  [left + 9, left + 22, railX, right - 12].forEach((tx) => setTileVisual(world, tx, railY - 2, "floor", MINE_LAYOUT_TILES.lantern));
}

function buildPortTileLayout(world) {
  paintTileBlock(world, 0, 0, world.tilesW, world.tilesH, "water", PORT_LAYOUT_TILES.water);
  paintTileBlock(world, 0, 0, world.tilesW, 15, "floor", PORT_LAYOUT_TILES.sand);
  paintTileBlock(world, 0, 15, world.tilesW, 7, "floor", PORT_LAYOUT_TILES.sand);
  paintTileBlock(world, 12, 14, 44, 12, "floorAlt", PORT_LAYOUT_TILES.stone);
  paintTileBlock(world, 18, 20, 32, 7, "floorAlt", PORT_LAYOUT_TILES.cargo);
  paintTileBlock(world, 0, 22, world.tilesW, 3, "water", PORT_LAYOUT_TILES.shallow);
  paintRegionalStraightPath(world, 30, 5, 26, "v", 5, "path", PORT_LAYOUT_TILES.dockV, PORT_LAYOUT_TILES.dockVAlt);
  paintRegionalStraightPath(world, 19, 28, 31, "h", 5, "path", PORT_LAYOUT_TILES.dockH, PORT_LAYOUT_TILES.dockHAlt);
  paintRegionalStraightPath(world, 16, 23, 18, "h", 3, "path", PORT_LAYOUT_TILES.dockH, PORT_LAYOUT_TILES.dockPostH);
  paintRegionalStraightPath(world, 45, 20, 15, "v", 3, "path", PORT_LAYOUT_TILES.dockV, PORT_LAYOUT_TILES.dockPostV);

  addWaterObstacle(world, 0, 25 * TILE_SIZE, 18 * TILE_SIZE, world.height - 25 * TILE_SIZE);
  addWaterObstacle(world, 51 * TILE_SIZE, 25 * TILE_SIZE, world.width - 51 * TILE_SIZE, world.height - 25 * TILE_SIZE);
  addWaterObstacle(world, 18 * TILE_SIZE, 34 * TILE_SIZE, 33 * TILE_SIZE, world.height - 34 * TILE_SIZE);
}

function buildForestTileLayout(world) {
  paintTileBlock(world, 0, 0, world.tilesW, world.tilesH, "floor", FOREST_LAYOUT_TILES.grass);
  paintTileBlock(world, 9, 6, 10, 8, "floor", FOREST_LAYOUT_TILES.flowers);
  paintTileBlock(world, 43, 5, 16, 10, "floorAlt", FOREST_LAYOUT_TILES.roots);
  paintTileBlock(world, 33, 16, 16, 11, "floorAlt", FOREST_LAYOUT_TILES.moss);
  paintTileBlock(world, 48, 31, 11, 7, "water", FOREST_LAYOUT_TILES.pond);
  addTileObstacleRect(world, 48, 31, 11, 7, "enchanted-water");

  paintRegionalStraightPath(world, 5, 23, 45, "h", 3, "path", FOREST_LAYOUT_TILES.pathH, FOREST_LAYOUT_TILES.pathHAlt);
  paintRegionalStraightPath(world, 35, 23, 18, "v", 3, "path", FOREST_LAYOUT_TILES.pathV, FOREST_LAYOUT_TILES.pathVAlt);
  paintRegionalStraightPath(world, 20, 17, 18, "h", 2, "path", FOREST_LAYOUT_TILES.pathH);
  [22, 34, 45].forEach((tx) => setTileVisual(world, tx, 23, "path", FOREST_LAYOUT_TILES.pathT));
  paintTileBlock(world, 38, 18, 8, 6, "floorAlt", FOREST_LAYOUT_TILES.glow);
}

function addMineManualProps(world) {
  placeRegionalProp(world, "mine_entrance", 58, 12, 190, 150, { footprint: { w: 118, h: 34, y: 50 } });
  placeRegionalProp(world, "mine_workbench", 19, 12, 120, 82, { footprint: { w: 82, h: 24, y: 26 } });
  placeRegionalProp(world, "mine_lift_platform", 50, 25, 132, 98, { footprint: { w: 96, h: 30, y: 30 } });
  placeRegionalProp(world, "mine_rope_winch", 42, 12, 105, 88, { footprint: { w: 72, h: 24, y: 28 } });
  [[13,15],[25,16],[35,26],[47,18],[54,28]].forEach(([tx, ty]) => placeRegionalProp(world, "mine_support_beam", tx, ty, 82, 118, { footprint: { w: 48, h: 24, y: 40 } }));
  [[12,31],[32,9],[51,10],[55,19],[16,18],[45,30]].forEach(([tx, ty], i) => placeRegionalProp(world, i % 2 ? "mine_crystal_ore_node" : "mine_ore_pile", tx, ty, 78, 62, { footprint: { w: 48, h: 24, y: 16 } }));
  [[22,22],[39,20],[50,23]].forEach(([tx, ty]) => placeRegionalProp(world, "mine_lantern_post", tx, ty, 54, 78, { collidable: false, occludesPlayer: false }));
  placeRegionalProp(world, "mine_cart_prop", 27, 22, 86, 54, { footprint: { w: 66, h: 28, y: 10 }, occludesPlayer: false });
  placeRegionalProp(world, "mine_pickaxe_rack", 15, 12, 70, 78, { footprint: { w: 42, h: 22, y: 24 }, occludesPlayer: false });
  placeRegionalProp(world, "mine_supply_crates", 45, 28, 82, 62, { footprint: { w: 56, h: 24, y: 15 }, occludesPlayer: false });
}

function addPortManualProps(world) {
  placeRegionalProp(world, "port_warehouse", 17, 12, 205, 154, { footprint: { w: 150, h: 48, y: 50 } });
  placeRegionalProp(world, "port_harbor_office", 50, 13, 178, 140, { footprint: { w: 130, h: 42, y: 45 } });
  placeRegionalProp(world, "port_lighthouse", 60, 8, 105, 185, { footprint: { w: 54, h: 30, y: 64 } });
  placeRegionalProp(world, "port_fish_market_stall", 28, 18, 115, 88, { footprint: { w: 82, h: 26, y: 28 } });
  placeRegionalProp(world, "port_boat_repair_shed", 41, 17, 130, 92, { footprint: { w: 92, h: 28, y: 30 } });
  placeRegionalProp(world, "port_crane_hoist", 23, 27, 132, 138, { footprint: { w: 78, h: 30, y: 44 } });
  [[32,28],[43,27],[47,22]].forEach(([tx, ty]) => placeRegionalProp(world, "port_mooring_posts", tx, ty, 54, 70, { collidable: false, occludesPlayer: false }));
  [[25,21],[38,22],[48,20]].forEach(([tx, ty]) => placeRegionalProp(world, "port_cargo_stack", tx, ty, 78, 60, { footprint: { w: 54, h: 22, y: 15 }, occludesPlayer: false }));
  placeRegionalProp(world, "port_fishing_nets", 34, 20, 84, 54, { collidable: false, occludesPlayer: false });
  placeRegionalProp(world, "port_fishing_boat", 18, 34, 170, 118, { collidable: false, occludesPlayer: false });
  placeRegionalProp(world, "port_rowboat", 52, 32, 124, 78, { collidable: false, occludesPlayer: false });
}

function addForestManualProps(world) {
  placeRegionalProp(world, "forest_magical_shrine", 41, 16, 165, 142, { footprint: { w: 98, h: 30, y: 47 } });
  placeRegionalProp(world, "forest_portal_stone_circle", 43, 24, 135, 108, { footprint: { w: 92, h: 26, y: 31 }, occludesPlayer: false });
  placeRegionalProp(world, "forest_ancient_arch", 30, 21, 145, 142, { footprint: { w: 86, h: 24, y: 38 } });
  [[11,9],[15,35],[55,11],[58,26],[21,8],[62,39],[8,31],[50,40],[26,36],[60,18]].forEach(([tx, ty], i) => {
    const kind = i % 3 === 0 ? "forest_large_magical_tree" : (i % 3 === 1 ? "forest_twisted_glowing_tree" : "forest_enchanted_stump");
    placeRegionalProp(world, kind, tx, ty, 102 + (i % 2) * 28, 136 + (i % 2) * 24, { footprint: { w: 58, h: 28, y: 44 } });
  });
  [[18,18],[25,15],[37,29],[53,24],[47,10]].forEach(([tx, ty], i) => placeRegionalProp(world, i % 2 ? "forest_glowing_crystal_cluster" : "forest_rune_stone_large", tx, ty, 78, 70, { footprint: { w: 48, h: 22, y: 18 }, occludesPlayer: false }));
  [[14,22],[31,26],[39,14],[51,28],[44,35],[27,31],[20,28]].forEach(([tx, ty], i) => placeRegionalProp(world, ["forest_glowing_mushroom_cluster", "forest_lantern_plant", "forest_enchanted_bush", "forest_luminous_root_cluster"][i % 4], tx, ty, 54, 48, { collidable: false, occludesPlayer: false }));
  placeRegionalProp(world, "forest_magical_pond", 53, 34, 170, 120, { collidable: false, occludesPlayer: false });
}

function rectsOverlap(x1, y1, w1, h1, x2, y2, w2, h2) {
  return x1 < x2 + w2 && x1 + w1 > x2 && y1 < y2 + h2 && y1 + h1 > y2;
}

function buildBoundaries(world) {
  const wall = 3 * TILE_SIZE;
  world.obstacles.push({ x: 0, y: 0, w: world.width, h: wall, kind: "wall" });
  world.obstacles.push({ x: 0, y: world.height - wall, w: world.width, h: wall, kind: "wall" });
  world.obstacles.push({ x: 0, y: 0, w: wall, h: world.height, kind: "wall" });
  world.obstacles.push({ x: world.width - wall, y: 0, w: wall, h: world.height, kind: "wall" });
}

function choosePropByBiome(biome, idx) {
  if (biome === "forest") return idx % 2 === 0 ? PROP_IMAGE_PATHS.wind : PROP_IMAGE_PATHS.wagon;
  if (biome === "space") return idx % 2 === 0 ? PROP_IMAGE_PATHS.habitat : PROP_IMAGE_PATHS.observatory;
  if (biome === "coast") return idx % 2 === 0 ? PROP_IMAGE_PATHS.transport : PROP_IMAGE_PATHS.buggy;
  if (biome === "hospital") return idx % 2 === 0 ? PROP_IMAGE_PATHS.transport : PROP_IMAGE_PATHS.gate;
  return idx % 2 === 0 ? PROP_IMAGE_PATHS.buggy : PROP_IMAGE_PATHS.transport;
}


function addStructure(world, x, y, w, h, label, color, accent = null) {
  const wallThickness = 18;
  const entranceW = Math.min(120, w * 0.38);
  const roofColor = accent || color;
  world.deco.push({
    kind: "structure",
    x,
    y,
    w,
    h,
    label,
    color,
    roofColor,
    collidable: true,
    occludesPlayer: true
  });
  world.obstacles.push({ x: x - w / 2, y: y - h / 2, w, h: wallThickness, kind: "structure-wall" });
  world.obstacles.push({ x: x - w / 2, y: y + h / 2 - wallThickness, w: (w - entranceW) / 2, h: wallThickness, kind: "structure-wall" });
  world.obstacles.push({ x: x + entranceW / 2, y: y + h / 2 - wallThickness, w: (w - entranceW) / 2, h: wallThickness, kind: "structure-wall" });
  world.obstacles.push({ x: x - w / 2, y: y - h / 2, w: wallThickness, h, kind: "structure-wall" });
  world.obstacles.push({ x: x + w / 2 - wallThickness, y: y - h / 2, w: wallThickness, h, kind: "structure-wall" });
  paintRect(world, x - w / 2 + wallThickness, y - h / 2 + wallThickness, w - wallThickness * 2, h - wallThickness * 2, "floorAlt");
}


function populateStructures(world, zoneCenters, hub) {
  const labelsByBiome = {
    forest: ["Mine de lithium", "For\u00eat sacr\u00e9e", "Village du littoral"],
    city: ["Galerie IA", "Atelier humain", "Agora du march\u00e9"],
    hospital: ["Urgences", "Laboratoire", "Pharmacie"],
    space: ["D\u00f4me colonie", "Labo bio", "Antenne Terre"],
    coast: ["Port", "March\u00e9", "Poste ranger"]
  };
  const labels = labelsByBiome[world.biome] || ["QG", "Atelier", "D\u00e9p\u00f4t"];
  const colors = BIOME_SKIN_COLORS[world.biome] || BIOME_SKIN_COLORS.urban;
  zoneCenters.forEach((zone, index) => {
    const w = 250 + (index % 2) * 48;
    const h = 178 + ((index + 1) % 2) * 44;
    const offsetY = index === 2 ? -110 : 96;
    addStructure(world, zone.x, zone.y + offsetY, w, h, labels[index] || "B\u00e2timent", colors[index % colors.length], colors[(index + 1) % colors.length]);
  });
  if (world.biome === "forest") {
    addStructure(world, hub.x + 260, hub.y - 210, 210, 135, "Port technique", "#1e3a5f", "#38bdf8");
  }
  addStructure(world, hub.x - 260, hub.y + 170, 220, 150, "Boutique", "#3f4c63", "#67e8f9");
}




function pickDecorKind(world, x, y, zoneCenters) {
  if (world.biome === "forest") {
    const nearMine = Math.hypot(x - zoneCenters[0].x, y - zoneCenters[0].y) < 420;
    const nearForest = Math.hypot(x - zoneCenters[1].x, y - zoneCenters[1].y) < 460;
    const nearVillage = Math.hypot(x - zoneCenters[2].x, y - zoneCenters[2].y) < 430;
    if (nearMine) return Math.random() < 0.45 ? "ore" : "mineCart";
    if (nearForest) return Math.random() < 0.75 ? "tree" : "stoneCircle";
    if (nearVillage) return Math.random() < 0.55 ? "houseSmall" : "crate";
    return Math.random() < 0.5 ? "tree" : "windTurbine";
  }
  if (world.biome === "coast") return Math.random() < 0.45 ? "boat" : "crate";
  if (world.biome === "space") return Math.random() < 0.5 ? "antenna" : "solar";
  if (world.biome === "hospital" || world.biome === "lab") return Math.random() < 0.5 ? "terminal" : "crate";
  return Math.random() < 0.5 ? "sign" : "crate";
}

function getDecorImagePath(kind, world) {
  if (kind === "windTurbine") return PROP_IMAGE_PATHS.wind;
  if (kind === "mineCart") return PROP_IMAGE_PATHS.wagon;
  if (kind === "boat") return PROP_IMAGE_PATHS.rockWaterAlt;
  if (kind === "crate") return PROP_IMAGE_PATHS.chest;
  if (kind === "stoneCircle" || kind === "ore") return PROP_IMAGE_PATHS.rockWater;
  if (kind === "terminal" && (world.biome === "lab" || world.biome === "space")) return PROP_IMAGE_PATHS.gate;
  if (kind === "solar" || kind === "antenna") return kind === "solar" ? PROP_IMAGE_PATHS.observatory : PROP_IMAGE_PATHS.habitat;
  return null;
}
function populateDecorations(world, zoneCenters, hub) {
  const reserved = [
    { x: hub.x, y: hub.y, r: 330 },
    ...zoneCenters.map((z) => ({ x: z.x, y: z.y, r: 165 }))
  ];
  const propCount = world.biome === "forest" ? 70 : 46;
  for (let i = 0; i < propCount; i += 1) {
    const size = 38 + Math.random() * 34;
    let placed = false;
    for (let tries = 0; tries < 42 && !placed; tries += 1) {
      const x = 170 + Math.random() * (world.width - 340);
      const y = 170 + Math.random() * (world.height - 340);
      const blocked = reserved.some((r) => Math.hypot(x - r.x, y - r.y) < r.r);
      if (blocked) continue;
      const rect = { x: x - size / 2, y: y - size / 2, w: size, h: size };
      const overlaps = world.obstacles.some((o) => rectsOverlap(rect.x, rect.y, rect.w, rect.h, o.x, o.y, o.w, o.h));
      if (overlaps) continue;

      const kind = pickDecorKind(world, x, y, zoneCenters);
      const collidable = !["grass", "flower"].includes(kind);
      const imagePath = getDecorImagePath(kind, world);
      world.deco.push({ x, y, w: size, h: size, kind, imagePath, collidable, variant: Math.floor(Math.random() * 5), tint: Math.random() });
      if (collidable) {
        const pad = kind === "tree" ? size * 0.34 : size * 0.22;
        world.obstacles.push({ x: x - size / 2 + pad, y: y - size / 2 + pad, w: size - pad * 2, h: size - pad * 2, kind: "prop" });
      }
      placed = true;
    }
  }
}



function createWorldShell(scene, region, biomeOverride = null) {
  const tilesW = region.tilesW || DEFAULT_WORLD_TILES.w;
  const tilesH = region.tilesH || DEFAULT_WORLD_TILES.h;
  const width = tilesW * TILE_SIZE;
  const height = tilesH * TILE_SIZE;
  const biome = biomeOverride || region.biome || deriveBiome(scene.theme);
  const palette = { ...(BIOME_PRESETS[biome] || BIOME_PRESETS.forest), ...(region.palette || {}) };
  return {
    id: scene.id,
    levelNumber: extractLevelNumber(scene.id),
    scene,
    biome,
    palette,
    regionId: region.id || "default",
    regionLabel: region.label || "Region",
    region,
    tilesW,
    tilesH,
    width,
    height,
    tileData: new Array(tilesW * tilesH).fill("floor"),
    tileOverrides: new Array(tilesW * tilesH).fill(null),
    obstacles: [],
    deco: [],
    npcs: [],
    walkers: [],
    merchants: [],
    gate: null,
    master: null,
    portals: [],
    enemies: [],
    projectiles: [],
    fx: [],
    loot: [],
    walkerZones: [],
    enemyZones: [],
    safeZones: [],
    enemyRespawn: { interval: 120, nextAt: null, batch: 4 },
    enemyTargetCount: 0,
    spawn: { x: width * 0.5, y: height * 0.55 }
  };
}

function addRegionPortal(world, portal) {
  const x = portal.x <= 1 ? portal.x * world.width : portal.x;
  const y = portal.y <= 1 ? portal.y * world.height : portal.y;
  world.portals.push({
    id: `portal_${world.regionId}_${portal.target}`,
    x,
    y,
    r: 42,
    target: portal.target,
    label: portal.label || portal.target,
    color: portal.color || "#facc15",
    style: portal.style || "portal",
    alwaysLabel: !!portal.alwaysLabel,
    labelYOffset: portal.labelYOffset || 0,
    arrival: portal.arrival || null
  });
}

function addFactionNpcForRegion(world, scene, region) {
  if (typeof region.characterIndex !== "number") return;
  const chars = scene.narrative && Array.isArray(scene.narrative.characters) ? scene.narrative.characters : [];
  const char = chars[region.characterIndex] || chars[0];
  if (!char) return;
  const npc = {
    id: char.id || `npc_${region.id}`,
    talkable: true,
    regionId: region.id,
    x: world.width * 0.5,
    y: world.height * 0.43,
    r: 20,
    name: fixText(char.name || "Conseiller"),
    role: fixText(char.role || "Perspective"),
    bio: fixText(char.bio || ""),
    avatar: char.avatar ? `../${String(char.avatar).replace(/^\.\//, "")}` : "../assets/avatar_architecte.png",
    spritePath: getMainNpcSpritePath(char, region),
    idleSheetPath: getChiefNpcIdleSheetPath(region),
    isZoneChief: true,
    questGiver: true,
    archetype: char.archetype || null,
    spoken: false,
    factionIndex: region.characterIndex,
    dialogue: {
      shortLine: region.shortLine,
      viewpoint: region.viewpoint,
      consequence: region.consequence,
      counter: region.counter,
      values: region.values || [],
      rewardHint: region.rewardHint || "Recompense: or, XP et objet rare."
    },
    quest: {
      title: region.questTitle,
      main: region.questMain,
      optional: region.questOptional
    }
  };
  if (region.type === "mine") { npc.x = world.width * 0.58; npc.y = world.height * 0.45; }
  if (region.type === "forest") { npc.x = world.width * 0.53; npc.y = world.height * 0.46; }
  if (region.type === "port") { npc.x = world.width * 0.48; npc.y = world.height * 0.50; }
  world.npcs.push(npc);
}

function addVillageMaster(world, region) {
  if (!region.master) return;
  world.master = {
    id: region.master.id,
    x: world.width * 0.50,
    y: world.height * 0.40,
    r: 22,
    name: region.master.name,
    role: region.master.role,
    bio: region.master.bio,
    prompt: region.master.prompt,
    regionId: region.id,
    spritePath: REGION_MAIN_NPC_SPRITE_PATHS.village,
    idleSheetPath: getChiefNpcIdleSheetPath(region),
    isZoneChief: true,
    questGiver: true,
    dialogue: {
      shortLine: "Avant le conseil, explore la mine, la forêt et le port. Les chemins sont dangereux: prépare ton équipement.",
      viewpoint: "Je ne te demande pas de choisir maintenant. Va rencontrer chaque chef de faction, puis reviens justifier ton avis.",
      consequence: "Si tu ignores une zone, ton vote risque d'oublier des consequences importantes.",
      counter: "Certains chemins sont risqués, mais comprendre le village demande de sortir de la place centrale.",
      rewardHint: "Accepte la quête d'exploration pour suivre les zones et les personnes a rencontrer."
    },
    quest: {
      title: "Explorer les zones du dilemme",
      main: "Visiter la mine, la forêt et le port pour parler aux trois chefs de faction.",
      optional: "Les chemins sont dangereux: avance équipé et reviens au village si besoin."
    }
  };
}

function addRegionalDecor(world, kind, count, area = null) {
  const bounds = area || { x: 160, y: 160, w: world.width - 320, h: world.height - 320 };
  for (let i = 0; i < count; i += 1) {
    const size = 34 + Math.random() * 42;
    const x = bounds.x + Math.random() * bounds.w;
    const y = bounds.y + Math.random() * bounds.h;
    const tooNearSpawn = Math.hypot(x - world.spawn.x, y - world.spawn.y) < 220;
    const tooNearPortal = world.portals.some((portal) => Math.hypot(x - portal.x, y - portal.y) < 120);
    const tooNearNpc = [...world.npcs, ...(world.master ? [world.master] : [])].some((npc) => Math.hypot(x - npc.x, y - npc.y) < 125);
    if (tooNearSpawn || tooNearPortal || tooNearNpc) continue;
    world.deco.push({ id: uid("region_deco"), kind, x, y, w: size, h: size, collidable: kind !== "flower" });
    if (kind !== "flower") world.obstacles.push({ x: x - size * 0.32, y: y - size * 0.28, w: size * 0.64, h: size * 0.48, soft: true });
  }
}
function addPlacedProp(world, kind, x, y, w, h, options = {}) {
  const collidable = options.collidable !== false;
  world.deco.push({
    id: uid("region_prop"),
    kind,
    x,
    y,
    w,
    h,
    collidable,
    occludesPlayer: options.occludesPlayer ?? h > 110,
    drawScale: options.drawScale || 1,
    yAnchor: options.yAnchor ?? 0.5
  });
  if (!collidable) return;
  const footprint = options.footprint || { w: w * 0.62, h: Math.max(18, h * 0.24), y: h * 0.28 };
  world.obstacles.push({
    x: x - footprint.w / 2,
    y: y + (footprint.y || 0) - footprint.h / 2,
    w: footprint.w,
    h: footprint.h,
    kind: options.obstacleKind || "region-prop",
    soft: options.soft !== false
  });
}

function scatterRegionProps(world, kinds, count, area, options = {}) {
  if (!Array.isArray(kinds) || !kinds.length) return;
  const bounds = area || { x: 160, y: 160, w: world.width - 320, h: world.height - 320 };
  const sizeMin = options.sizeMin || 40;
  const sizeMax = options.sizeMax || 78;
  const reserved = [
    { x: world.spawn.x, y: world.spawn.y, r: options.spawnSafeRadius || 220 },
    ...(world.master ? [{ x: world.master.x, y: world.master.y, r: 150 }] : []),
    ...world.npcs.map((npc) => ({ x: npc.x, y: npc.y, r: 150 })),
    ...world.merchants.map((merchant) => ({ x: merchant.x, y: merchant.y, r: 130 })),
    ...world.portals.map((portal) => ({ x: portal.x, y: portal.y, r: 130 }))
  ];
  for (let i = 0; i < count; i += 1) {
    let placed = false;
    for (let tries = 0; tries < 44 && !placed; tries += 1) {
      const kind = kinds[(i + tries) % kinds.length];
      const size = sizeMin + Math.random() * (sizeMax - sizeMin);
      const x = bounds.x + Math.random() * bounds.w;
      const y = bounds.y + Math.random() * bounds.h;
      if (reserved.some((spot) => Math.hypot(x - spot.x, y - spot.y) < spot.r)) continue;
      const rect = { x: x - size * 0.42, y: y - size * 0.35, w: size * 0.84, h: size * 0.7 };
      if (world.obstacles.some((o) => rectsOverlap(rect.x, rect.y, rect.w, rect.h, o.x, o.y, o.w, o.h))) continue;
      const h = size * (options.heightRatio || 1.05);
      addPlacedProp(world, kind, x, y, size, h, {
        collidable: options.collidable ?? true,
        occludesPlayer: options.occludesPlayer ?? h > 90,
        footprint: options.footprint || { w: size * 0.46, h: Math.max(16, size * 0.24), y: h * 0.28 }
      });
      placed = true;
    }
  }
}



function addShopProp(world, assetKey, x, y, w, h, options = {}) {
  const collidable = options.collidable !== false;
  world.deco.push({
    id: uid("shop_prop"),
    kind: "shop_prop",
    imagePath: SHOP_INTERIOR_ASSETS[assetKey],
    x,
    y,
    w,
    h,
    collidable,
    occludesPlayer: options.occludesPlayer ?? h > 96,
    drawScale: options.drawScale || 1,
    yAnchor: options.yAnchor ?? 0.5,
    label: options.label || null
  });
  if (!collidable) return;
  const footprint = options.footprint || { w: w * 0.62, h: Math.max(18, h * 0.24), y: h * 0.18 };
  world.obstacles.push({
    x: x - footprint.w / 2,
    y: y + (footprint.y || 0) - footprint.h / 2,
    w: footprint.w,
    h: footprint.h,
    kind: options.obstacleKind || "shop-prop",
    soft: options.soft !== false
  });
}

function paintShopInteriorTiles(world) {
  fillTiles(world, "wall");
  const woodTiles = [SHOP_INTERIOR_ASSETS.woodFloorA, SHOP_INTERIOR_ASSETS.woodFloorB, SHOP_INTERIOR_ASSETS.woodFloorC];
  const stoneTiles = [SHOP_INTERIOR_ASSETS.stoneFloorA, SHOP_INTERIOR_ASSETS.stoneFloorB, SHOP_INTERIOR_ASSETS.stoneFloorC];
  paintTileBlock(world, 2, 3, world.tilesW - 4, world.tilesH - 5, "floor", woodTiles);
  paintTileBlock(world, 3, 3, world.tilesW - 6, 2, "floorAlt", stoneTiles);
  paintTileBlock(world, 4, 12, world.tilesW - 8, 4, "floorAlt", stoneTiles);
  paintTileBlock(world, 13, 6, 6, 5, "path", [SHOP_INTERIOR_ASSETS.redRug]);
  for (let x = 1; x < world.tilesW - 1; x += 1) {
    setTileVisual(world, x, 1, "wall", SHOP_INTERIOR_ASSETS.wallStraight);
    setTileVisual(world, x, 2, "wall", SHOP_INTERIOR_ASSETS.wallStraight);
  }
  setTileVisual(world, 1, 1, "wall", SHOP_INTERIOR_ASSETS.wallCornerA);
  setTileVisual(world, world.tilesW - 2, 1, "wall", SHOP_INTERIOR_ASSETS.wallCornerB);
  setTileVisual(world, Math.floor(world.tilesW / 2), world.tilesH - 2, "path", SHOP_INTERIOR_ASSETS.door);
}

function buildBlacksmithShopInterior(world) {
  world.spawn = { x: world.width * 0.50, y: world.height * 0.78 };
  world.safeZones = [{ id: "forge_room", label: "Forge", enemyFree: true, x: world.width / 2, y: world.height / 2, r: Math.max(world.width, world.height) }];
  world.enemyTargetCount = 0;
  paintShopInteriorTiles(world);

  addShopProp(world, "forge", world.width * 0.20, world.height * 0.25, 190, 142, { footprint: { w: 120, h: 34, y: 34 }, occludesPlayer: true });
  addShopProp(world, "anvil", world.width * 0.28, world.height * 0.43, 120, 74, { footprint: { w: 84, h: 28, y: 16 }, occludesPlayer: false });
  addShopProp(world, "workbench", world.width * 0.78, world.height * 0.27, 150, 118, { footprint: { w: 106, h: 30, y: 24 }, occludesPlayer: true });
  addShopProp(world, "shelfWeapons", world.width * 0.50, world.height * 0.21, 158, 140, { footprint: { w: 94, h: 24, y: 34 }, occludesPlayer: true });
  addShopProp(world, "shelfPotions", world.width * 0.66, world.height * 0.22, 160, 132, { footprint: { w: 96, h: 24, y: 34 }, occludesPlayer: true });
  addShopProp(world, "shelfGeneral", world.width * 0.36, world.height * 0.22, 150, 130, { footprint: { w: 90, h: 24, y: 34 }, occludesPlayer: true });
  addShopProp(world, "armorStand", world.width * 0.86, world.height * 0.49, 92, 138, { footprint: { w: 52, h: 28, y: 38 }, occludesPlayer: true });
  addShopProp(world, "goldChest", world.width * 0.13, world.height * 0.58, 110, 92, { footprint: { w: 76, h: 30, y: 18 }, occludesPlayer: false });
  addShopProp(world, "barrels", world.width * 0.10, world.height * 0.34, 112, 92, { footprint: { w: 76, h: 30, y: 18 }, occludesPlayer: false });
  addShopProp(world, "crates", world.width * 0.88, world.height * 0.33, 120, 96, { footprint: { w: 86, h: 32, y: 18 }, occludesPlayer: false });
  addShopProp(world, "sacks", world.width * 0.78, world.height * 0.64, 92, 76, { footprint: { w: 68, h: 26, y: 14 }, occludesPlayer: false });
  addShopProp(world, "ledger", world.width * 0.57, world.height * 0.42, 92, 74, { collidable: false, occludesPlayer: false });
  addShopProp(world, "lantern", world.width * 0.12, world.height * 0.17, 58, 88, { footprint: { w: 30, h: 24, y: 24 }, occludesPlayer: true });
  addShopProp(world, "lantern", world.width * 0.88, world.height * 0.17, 58, 88, { footprint: { w: 30, h: 24, y: 24 }, occludesPlayer: true });

  addShopProp(world, "counterLong", world.width * 0.50, world.height * 0.49, 260, 76, { footprint: { w: 250, h: 32, y: 12 }, occludesPlayer: false });
  addShopProp(world, "counterSmall", world.width * 0.35, world.height * 0.49, 116, 72, { footprint: { w: 104, h: 30, y: 12 }, occludesPlayer: false });
  addShopProp(world, "counterSmall", world.width * 0.65, world.height * 0.49, 116, 72, { footprint: { w: 104, h: 30, y: 12 }, occludesPlayer: false });
  addShopProp(world, "displayCounter", world.width * 0.50, world.height * 0.58, 164, 94, { footprint: { w: 130, h: 30, y: 16 }, occludesPlayer: false });
  addShopProp(world, "shopSign", world.width * 0.50, world.height * 0.12, 140, 74, { collidable: false, occludesPlayer: false });

  world.merchants = [{
    id: "merchant_blacksmith_inside",
    x: world.width * 0.50,
    y: world.height * 0.43,
    r: 22,
    name: "Forgeron-Marchand",
    idleSheetPath: SHOP_INTERIOR_ASSETS.blacksmithIdle,
    spriteScale: 4.2,
    interactionRange: 150
  }];
}

function addVillageManualProps(world) {
  const w = world.width;
  const h = world.height;
  const plaza = { x: w * 0.50, y: h * 0.48 };

  addPlacedProp(world, "village_market_stall", plaza.x - 230, plaza.y - 110, 82, 72, { footprint: { w: 58, h: 20, y: 20 }, occludesPlayer: false });
  addPlacedProp(world, "village_market_stall", plaza.x + 230, plaza.y - 104, 82, 72, { footprint: { w: 58, h: 20, y: 20 }, occludesPlayer: false });
  addPlacedProp(world, "village_bench", plaza.x - 155, plaza.y + 190, 74, 44, { footprint: { w: 58, h: 18, y: 10 }, occludesPlayer: false });
  addPlacedProp(world, "village_bench", plaza.x + 155, plaza.y + 190, 74, 44, { footprint: { w: 58, h: 18, y: 10 }, occludesPlayer: false });
  addPlacedProp(world, "village_lamp_post", plaza.x - 330, plaza.y - 210, 42, 86, { footprint: { w: 24, h: 20, y: 28 }, occludesPlayer: true });
  addPlacedProp(world, "village_lamp_post", plaza.x + 330, plaza.y - 210, 42, 86, { footprint: { w: 24, h: 20, y: 28 }, occludesPlayer: true });
  addPlacedProp(world, "village_lamp_post", plaza.x - 330, plaza.y + 235, 42, 86, { footprint: { w: 24, h: 20, y: 28 }, occludesPlayer: true });
  addPlacedProp(world, "village_lamp_post", plaza.x + 330, plaza.y + 235, 42, 86, { footprint: { w: 24, h: 20, y: 28 }, occludesPlayer: true });

  addPlacedProp(world, "village_cart", w * 0.37, h * 0.53, 96, 68, { footprint: { w: 76, h: 28, y: 16 }, occludesPlayer: false });
  addPlacedProp(world, "village_water_trough", w * 0.75, h * 0.60, 86, 48, { footprint: { w: 70, h: 22, y: 10 }, occludesPlayer: false });
  addPlacedProp(world, "village_signpost", w * 0.57, h * 0.66, 52, 86, { footprint: { w: 28, h: 20, y: 28 }, occludesPlayer: false });

  addPlacedProp(world, "village_barrel_stack", w * 0.22, h * 0.54, 68, 66, { footprint: { w: 48, h: 24, y: 18 }, occludesPlayer: false });
  addPlacedProp(world, "village_crate_stack", w * 0.25, h * 0.54, 70, 64, { footprint: { w: 50, h: 24, y: 18 }, occludesPlayer: false });
  addPlacedProp(world, "village_chopping_block", w * 0.31, h * 0.67, 66, 56, { footprint: { w: 46, h: 20, y: 14 }, occludesPlayer: false });
  addPlacedProp(world, "village_sacks", w * 0.63, h * 0.55, 72, 52, { footprint: { w: 52, h: 20, y: 12 }, occludesPlayer: false });
  addPlacedProp(world, "village_barrel_stack", w * 0.70, h * 0.55, 68, 66, { footprint: { w: 48, h: 24, y: 18 }, occludesPlayer: false });

  addPlacedProp(world, "village_flower_planter", w * 0.43, h * 0.35, 58, 42, { collidable: false, occludesPlayer: false });
  addPlacedProp(world, "village_flower_planter", w * 0.57, h * 0.35, 58, 42, { collidable: false, occludesPlayer: false });
  addPlacedProp(world, "village_fence_gate", w * 0.82, h * 0.46, 84, 46, { footprint: { w: 70, h: 18, y: 10 }, occludesPlayer: false });
  addPlacedProp(world, "village_fence_gate", w * 0.14, h * 0.45, 84, 46, { footprint: { w: 70, h: 18, y: 10 }, occludesPlayer: false });
}

function addWaterObstacle(world, x, y, w, h) {
  world.obstacles.push({ x, y, w, h, kind: "deep-water", soft: false });
}

function decorateRegionWorld(world) {
  const region = world.region;
  fillTiles(world, region.type === "mine" ? "wall" : "floor");
  if (region.type !== "village") paintPatches(world, "floorAlt", 96, 3, 7);
  buildBoundaries(world);
  for (const portal of region.portals || []) addRegionPortal(world, portal);

  if (region.type === "village") {
    const hub = { x: world.width * 0.50, y: world.height * 0.48 };
    world.safeZones = [
      { id: "village_centre", label: "Centre du village", enemyFree: true, x: hub.x, y: hub.y, r: Math.min(world.width, world.height) * 0.31 },
      { id: "village_north_houses", label: "Maisons du village", enemyFree: true, x: world.width * 0.18, y: world.height * 0.08, w: world.width * 0.66, h: world.height * 0.23 }
    ];
    buildVillageTileLayout(world);

    addPlacedProp(world, "village_notice_board", world.width * 0.50, world.height * 0.31, 150, 110, { footprint: { w: 80, h: 22, y: 40 }, occludesPlayer: false });
    addPlacedProp(world, "village_house_small", world.width * 0.22, world.height * 0.25, 175, 145, { footprint: { w: 132, h: 45, y: 45 } });
    addPlacedProp(world, "village_house_chimney", world.width * 0.38, world.height * 0.20, 190, 155, { footprint: { w: 140, h: 48, y: 48 } });
    addPlacedProp(world, "village_cottage_thatched", world.width * 0.66, world.height * 0.21, 188, 154, { footprint: { w: 138, h: 46, y: 48 } });
    addPlacedProp(world, "village_blacksmith", world.width * 0.27, world.height * 0.62, 206, 165, { footprint: { w: 155, h: 52, y: 55 } });
    addPlacedProp(world, "village_tavern", world.width * 0.66, world.height * 0.62, 210, 165, { footprint: { w: 160, h: 52, y: 55 } });
    addPlacedProp(world, "village_general_store", world.width * 0.80, world.height * 0.33, 190, 150, { footprint: { w: 138, h: 44, y: 48 } });
    addPlacedProp(world, "village_stable", world.width * 0.79, world.height * 0.66, 190, 150, { footprint: { w: 145, h: 46, y: 46 } });
    addPlacedProp(world, "village_well_roof", world.width * 0.42, world.height * 0.56, 92, 118, { footprint: { w: 56, h: 28, y: 36 } });
    addPlacedProp(world, "village_windmill", world.width * 0.16, world.height * 0.78, 170, 205, { footprint: { w: 96, h: 42, y: 72 } });
    addPlacedProp(world, "village_garden_hut", world.width * 0.83, world.height * 0.78, 168, 132, { footprint: { w: 128, h: 38, y: 42 } });
    addPlacedProp(world, "village_barn", world.width * 0.15, world.height * 0.38, 178, 142, { footprint: { w: 132, h: 42, y: 46 } });
    addVillageManualProps(world);

    addVillageMaster(world, region);
    scatterRegionProps(world, ["village_flower_planter", "village_sacks", "village_crate_stack"], 8, { x: world.width * 0.12, y: world.height * 0.18, w: world.width * 0.76, h: world.height * 0.66 }, { sizeMin: 38, sizeMax: 62, collidable: false, occludesPlayer: false, spawnSafeRadius: 260 });
    world.walkerZones = [{ x: world.width * 0.52, y: world.height * 0.52, r: 460, type: "default" }];
    world.enemyZones = [
      { x: world.width * 0.10, y: world.height * 0.14, radiusMin: 150, radiusMax: 820 },
      { x: world.width * 0.91, y: world.height * 0.16, radiusMin: 150, radiusMax: 820 },
      { x: world.width * 0.12, y: world.height * 0.88, radiusMin: 150, radiusMax: 780 },
      { x: world.width * 0.91, y: world.height * 0.86, radiusMin: 150, radiusMax: 780 }
    ];
  } else if (region.type === "blacksmith_shop") {
    buildBlacksmithShopInterior(world);
  } else if (region.type === "mine") {
    world.spawn = { x: world.width * 0.14, y: world.height * 0.52 };
    buildMineTileLayout(world);
    addMineManualProps(world);
    addFactionNpcForRegion(world, state.currentScene, region);
    world.walkerZones = [{ x: world.width * 0.36, y: world.height * 0.47, r: 300, type: "mine" }];
    world.enemyZones = [
      { x: world.width * 0.63, y: world.height * 0.61, radiusMin: 120, radiusMax: 820 },
      { x: world.width * 0.79, y: world.height * 0.31, radiusMin: 120, radiusMax: 760 },
      { x: world.width * 0.41, y: world.height * 0.29, radiusMin: 130, radiusMax: 680 }
    ];
  } else if (region.type === "forest") {
    world.spawn = { x: world.width * 0.13, y: world.height * 0.50 };
    buildForestTileLayout(world);
    addForestManualProps(world);
    addFactionNpcForRegion(world, state.currentScene, region);
    world.walkerZones = [{ x: world.width * 0.54, y: world.height * 0.46, r: 430, type: "forest" }];
    world.enemyZones = [
      { x: world.width * 0.74, y: world.height * 0.35, radiusMin: 130, radiusMax: 800 },
      { x: world.width * 0.68, y: world.height * 0.74, radiusMin: 130, radiusMax: 800 },
      { x: world.width * 0.42, y: world.height * 0.22, radiusMin: 140, radiusMax: 700 }
    ];
  } else if (region.type === "port") {
    world.spawn = { x: world.width * 0.50, y: world.height * 0.17 };
    buildPortTileLayout(world);
    addPortManualProps(world);
    addFactionNpcForRegion(world, state.currentScene, region);
    world.walkerZones = [{ x: world.width * 0.48, y: world.height * 0.45, r: 405, type: "port" }];
    world.enemyZones = [
      { x: world.width * 0.24, y: world.height * 0.58, radiusMin: 130, radiusMax: 760 },
      { x: world.width * 0.76, y: world.height * 0.58, radiusMin: 130, radiusMax: 760 },
      { x: world.width * 0.50, y: world.height * 0.72, radiusMin: 120, radiusMax: 680 }
    ];
  }


  createWalkers(world, region.walkers || 5);
  createEnemies(world, region.enemies || 6);
}

function createRegionWorld(scene, regionId) {
  const region = getRegionDefinition(regionId, scene);
  if (!region) return null;
  const world = createWorldShell(scene, region, region.biome);
  decorateRegionWorld(world);
  return world;
}

function getRegionProgress(regionId) {
  if (!state.quest.regionProgress[regionId]) {
    state.quest.regionProgress[regionId] = { visited: false, talked: false, optional: false, rewarded: false };
  }
  return state.quest.regionProgress[regionId];
}

function addJournalEntry(text, regionId = null) {
  const id = `${regionId || "general"}:${text}`;
  if (state.quest.journalEntries.some((entry) => entry.id === id)) return;
  state.quest.journalEntries.push({ id, regionId, text, time: Date.now() });
  renderQuestTracker();
}

function registerRegionVisit(regionId) {
  const region = getRegionDefinition(regionId);
  if (!region) return;
  const progress = getRegionProgress(regionId);
  if (!progress.visited) {
    progress.visited = true;
    addJournalEntry(`Region decouverte: ${region.label}.`, regionId);
  }
  state.currentRegion = regionId;
  renderQuestTracker();
}


function getRegionContactName(regionId) {
  const region = getRegionDefinition(regionId);
  const chars = state.currentScene?.narrative?.characters || [];
  const char = typeof region?.characterIndex === "number" ? chars[region.characterIndex] : null;
  return fixText(char?.name || region?.shortLabel || region?.label || "chef de zone");
}

function getAcceptedQuestList() {
  return Object.values(state.quest.acceptedQuests || {}).sort((a, b) => a.time - b.time);
}

function getQuestRecordForNpc(npc, kind) {
  const config = getSceneRegionConfig();
  const region = getRegionDefinition(npc?.regionId) || state.world?.region;
  if (!npc || !config) return null;
  if (kind === "explore") {
    return {
      id: "explore_regions",
      type: "explore",
      npcId: npc.id,
      regionId: config.start,
      title: "Explorer les zones",
      desc: "Va à la mine, dans la forêt et au port. Les chemins sont dangereux: prépare ton équipement et parle au chef de chaque zone.",
      time: Date.now()
    };
  }
  if (!region || region.id === config.start) return null;
  if (kind === "main") {
    return {
      id: `region_${region.id}_main`,
      type: "region-main",
      npcId: npc.id,
      regionId: region.id,
      title: region.questTitle || `Comprendre ${region.label}`,
      desc: region.questMain || `Parler a ${npc.name} pour comprendre ce point de vue.`,
      time: Date.now()
    };
  }
  if (kind === "optional") {
    return {
      id: `region_${region.id}_optional`,
      type: "region-optional",
      npcId: npc.id,
      regionId: region.id,
      title: region.questOptional || `Stabiliser ${region.label}`,
      desc: "Objectif d'action: aider la zone pour obtenir or, XP et équipement, sans orienter ton vote moral.",
      time: Date.now()
    };
  }
  return null;
}

function questIsDone(quest) {
  if (!quest) return false;
  const config = getSceneRegionConfig();
  if (quest.type === "explore") {
    const required = config ? getRequiredFactionRegions() : [];
    return required.length > 0 && required.every((regionId) => getRegionProgress(regionId).talked);
  }
  const progress = getRegionProgress(quest.regionId);
  if (quest.type === "region-main") return progress.talked;
  if (quest.type === "region-optional") return progress.optional;
  return false;
}

function getQuestObjectives(quest) {
  const config = getSceneRegionConfig();
  if (!quest || !config) return [];
  if (quest.type === "explore") {
    return getRequiredFactionRegions().map((regionId) => {
      const region = getRegionDefinition(regionId);
      const progress = getRegionProgress(regionId);
      const contact = getRegionContactName(regionId);
      let text = `Aller vers ${region?.label || regionId} et parler à ${contact}.`;
      if (!progress.visited) text = `Suivre le chemin vers ${region?.label || regionId}: attention, la route est dangereuse.`;
      else if (!progress.talked) text = `Trouver ${contact} dans ${region?.label || regionId} et écouter son point de vue.`;
      else text = `${region?.label || regionId}: point de vue de ${contact} entendu.`;
      return { text, done: progress.talked };
    }).concat([{ text: "Revenir au village pour le conseil final.", done: allRequiredFactionsHeard() }]);
  }
  const region = getRegionDefinition(quest.regionId);
  const progress = getRegionProgress(quest.regionId);
  if (quest.type === "region-main") {
    return [
      { text: `Rejoindre ${region?.label || quest.regionId}.`, done: progress.visited },
      { text: `Parler a ${getRegionContactName(quest.regionId)}.`, done: progress.talked }
    ];
  }
  if (quest.type === "region-optional") {
    const challenge = state.quest.challenges?.[quest.npcId];
    return [
      { text: `Accepter l'aide locale de ${getRegionContactName(quest.regionId)}.`, done: true },
      { text: challenge?.active ? "Stabiliser la menace apparue dans la zone." : "Stabiliser la zone dangereuse.", done: progress.optional }
    ];
  }
  return [{ text: quest.desc || quest.title, done: questIsDone(quest) }];
}

function acceptQuestFromNpc(kind) {
  const npc = state.chatNpc;
  if (!npc) return;
  const quest = getQuestRecordForNpc(npc, kind);
  if (!quest) return;
  if (state.quest.acceptedQuests[quest.id]) {
    appendChatLine("Cette quête est déjà dans mon journal.", "player");
    appendChatLine("Garde-la dans ton suivi: elle t'aide à savoir où aller sans te donner la bonne réponse morale.", "npc");
    return;
  }
  state.quest.acceptedQuests[quest.id] = quest;
  state.quest.trackedQuestId = quest.id;
  playSfx("questAccepted", 0.38);
  addJournalEntry(`Quête acceptée: ${quest.title}. ${quest.desc}`, quest.regionId);
  appendChatLine(`J'accepte: ${quest.title}.`, "player");
  appendChatLine(kind === "optional"
    ? "D'accord. Cette aide donne du défi et une récompense, mais elle ne t'oblige pas à voter pour mon camp."
    : "Bien. Suis les objectifs dans ton journal: ils te guident sans remplacer ton jugement.", "npc");
  if (kind === "optional") spawnEliteForNpc(npc);
  renderChatChoices(npc);
  renderQuestJournal();
  renderQuestTracker();
  updateGuideText();
  updateHud();
  addNotification(`Quête ajoutée: ${quest.title}`, 2.6, "#facc15");
}

function renderQuestTracker() {
  if (!DOM.questTracker) return;
  const quests = getAcceptedQuestList();
  if (!quests.length) {
    DOM.questTracker.classList.add("hidden");
    DOM.questTracker.innerHTML = "";
    return;
  }
  const tracked = quests.find((quest) => quest.id === state.quest.trackedQuestId) || quests.find((quest) => !questIsDone(quest)) || quests[quests.length - 1];
  state.quest.trackedQuestId = tracked.id;
  const objectives = getQuestObjectives(tracked);
  const activeObjective = objectives.find((objective) => !objective.done) || objectives[0] || { text: tracked.desc || tracked.title, done: questIsDone(tracked) };
  const done = questIsDone(tracked);
  DOM.questTracker.classList.toggle("quest-tracker-done", done);
  DOM.questTracker.classList.toggle("quest-tracker-minimized", !!state.ui.questTrackerMinimized);
  DOM.questTracker.classList.remove("hidden");
  if (state.ui.questTrackerMinimized) {
    DOM.questTracker.innerHTML = `<button class="quest-tracker-toggle" type="button" data-quest-tracker-toggle title="Afficher le suivi">+</button><strong>Quête</strong><p>${escapeHtml(activeObjective.text)}</p>`;
    return;
  }
  DOM.questTracker.innerHTML = `<button class="quest-tracker-toggle" type="button" data-quest-tracker-toggle title="Minimiser le suivi">-</button><strong>${escapeHtml(tracked.title)}</strong><span>${done ? "terminée" : "en cours"}</span><p>${activeObjective.done ? "[x]" : "[ ]"} ${escapeHtml(activeObjective.text)}</p><small>J: journal détaillé</small>`;
}

function requiredFactionTalkCount() {
  return getRequiredFactionRegions().filter((regionId) => getRegionProgress(regionId).talked).length;
}

function allRequiredFactionsHeard() {
  const required = getRequiredFactionRegions();
  return required.length > 0 && required.every((regionId) => getRegionProgress(regionId).talked);
}

function transitionToRegion(targetRegionId, arrival = null) {
  const region = getRegionDefinition(targetRegionId);
  if (!region || !state.currentScene || !state.player) return;
  closeAllPanels();
  state.keysDown.clear();
  const stats = getEffectiveStats();
  state.world = createEmptyWorld(state.currentScene, targetRegionId);
  state.currentRegion = targetRegionId;
  playSfx(targetRegionId === "mine" ? "doorIndustrial" : "doorWood", 0.28);
  const arrivalX = arrival && Number.isFinite(arrival.x) ? (arrival.x <= 1 ? arrival.x * state.world.width : arrival.x) : state.world.spawn.x;
  const arrivalY = arrival && Number.isFinite(arrival.y) ? (arrival.y <= 1 ? arrival.y * state.world.height : arrival.y) : state.world.spawn.y;
  state.player.x = arrivalX;
  state.player.y = arrivalY;
  state.player.hp = Math.min(Math.max(1, state.player.hp), stats.maxHp);
  state.player.stamina = stats.maxStamina;
  state.player.mana = Math.min(stats.maxMana, Math.max(state.player.mana, stats.maxMana * 0.45));
  state.camera.x = 0;
  state.camera.y = 0;
  registerRegionVisit(targetRegionId);
  playRegionEntryMusic(targetRegionId);
  addNotification(`Carte: ${region.label}`, 2.4, region.color || "#facc15");
  updateHud();
  updateGuideText();
  renderQuestJournal();
}

function createNpcs(world, scene, zoneCenters) {
  const chars = (scene.narrative && Array.isArray(scene.narrative.characters) ? scene.narrative.characters : []).slice(0, 3);
  while (chars.length < 3) {
    chars.push({
      id: `fallback_${chars.length}`,
      name: `Conseiller ${chars.length + 1}`,
      role: "Perspective",
      bio: "Un point de vue supplementaire sur ce dilemme.",
      avatar: "../assets/avatar_architecte.png"
    });
  }

  chars.forEach((char, index) => {
    const zone = zoneCenters[index % zoneCenters.length];
    const npc = {
      id: char.id || uid("npc"),
      talkable: true,
      x: zone.x,
      y: zone.y,
      r: 20,
      name: fixText(char.name || `Conseiller ${index + 1}`),
      role: fixText(char.role || "Perspective"),
      bio: fixText(char.bio || ""),
      avatar: char.avatar ? `../${String(char.avatar).replace(/^\.\//, "")}` : "../assets/avatar_architecte.png",
      archetype: char.archetype || null,
      spoken: false,
      factionIndex: index
    };
    world.npcs.push(npc);
  });
}

function createWalkers(world, count) {
  const zones = world.walkerZones && world.walkerZones.length
    ? world.walkerZones
    : [{ x: world.width * 0.5, y: world.height * 0.5, r: 260, type: "default" }];
  for (let i = 0; i < count; i += 1) {
    const zone = zones[i % zones.length];
    const spritePaths = getNeutralWalkerSheetPaths(zone.type);
    const spritePath = spritePaths.length ? spritePaths[i % spritePaths.length] : null;
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * zone.r * 0.72;
    world.walkers.push({
      id: uid("walker"),
      talkable: false,
      x: clamp(zone.x + Math.cos(angle) * radius, 120, world.width - 120),
      y: clamp(zone.y + Math.sin(angle) * radius, 120, world.height - 120),
      homeX: zone.x,
      homeY: zone.y,
      leash: zone.r,
      zoneType: zone.type,
      r: 14,
      dir: Math.random() * Math.PI * 2,
      speed: 30 + Math.random() * 24,
      wanderT: 0.8 + Math.random() * 2,
      spritePath,
      facing: "down",
      moveVX: 0,
      moveVY: 0,
      animOffset: Math.random() * 6
    });
  }
}

function createMerchant(world, hub) {
  world.merchants = [{ id: "merchant_main", x: hub.x - 160, y: hub.y + 80, r: 20, name: "Forgeron-Marchand" }];
}

function createGate(world, hub) {
  world.gate = { x: hub.x + 360, y: hub.y, w: 82, h: 120, open: false };
}

function extractLevelNumber(id) {
  const match = String(id || "").match(/level_(\d+)/i);
  return match ? Number(match[1]) : 1;
}


function createEnemies(world, count, options = {}) {
  const level = world.levelNumber;
  if (options.setTarget !== false) world.enemyTargetCount = Math.max(world.enemyTargetCount || 0, count);
  const loadout = BIOME_ENEMY_LOADOUTS[world.biome] || BIOME_ENEMY_LOADOUTS.urban;
  const skinColors = BIOME_SKIN_COLORS[world.biome] || BIOME_SKIN_COLORS.urban;
  const zones = world.enemyZones && world.enemyZones.length ? world.enemyZones : [world.spawn];
  const safePoints = [world.spawn, ...(world.master ? [{ x: world.master.x, y: world.master.y }] : []), ...world.npcs.map((npc) => ({ x: npc.x, y: npc.y })), ...world.merchants.map((m) => ({ x: m.x, y: m.y }))];
  const spriteSheetPath = getRegionEnemySheetPath(world.regionId || world.region?.type);
  for (let i = 0; i < count && world.enemies.length < MAX_ENEMIES; i += 1) {
    const typeId = loadout[i % loadout.length];
    const type = ENEMY_TYPES.find((entry) => entry.id === typeId) || ENEMY_TYPES[Math.floor(Math.random() * ENEMY_TYPES.length)];
    const scale = 1 + Math.max(0, level - 1) * 0.12;
    const zone = zones[i % zones.length];
    let x = zone.x;
    let y = zone.y;
    let placed = false;
    for (let tries = 0; tries < 36 && !placed; tries += 1) {
      const angle = Math.random() * Math.PI * 2;
      const minRadius = zone.radiusMin ?? 80;
      const maxRadius = zone.radiusMax ?? 560;
      const radius = minRadius + Math.random() * Math.max(80, maxRadius - minRadius);
      x = clamp(zone.x + Math.cos(angle) * radius, 210, world.width - 210);
      y = clamp(zone.y + Math.sin(angle) * radius, 210, world.height - 210);
      const inSafe = safePoints.some((pt) => Math.hypot(x - pt.x, y - pt.y) < 280) || pointInEnemySafeZone(world, x, y, type.radius + 90);
      const blocked = world.obstacles.some((o) => circleRectIntersect(x, y, type.radius + 8, o));
      placed = !inSafe && !blocked;
    }
    if (!placed) continue;
    world.enemies.push({
      id: uid("enemy"), type, elite: false, x, y, r: type.radius,
      hp: Math.round(type.hp * scale), maxHp: Math.round(type.hp * scale),
      speed: type.speed * (1 + Math.max(0, level - 1) * 0.05), atk: Math.round(type.atk * scale),
      range: type.range, vision: type.vision, ranged: type.ranged, skinColor: skinColors[i % skinColors.length],
      spriteSheetPath,
      homeX: zone.x, homeY: zone.y, spawnZoneX: zone.x, spawnZoneY: zone.y, leash: options.respawn ? Math.max(520, zone.radiusMax || 520) : Math.max(620, (zone.radiusMax || 620) + 80),
      vx: 0, vy: 0, wanderT: 0, lastAttack: 0, immuneUntil: 0, facing: "down", moveVX: 0, moveVY: 0
    });
  }
}



function decorateMineZone(world, center) {
  if (!center || world.biome !== "forest") return;
  const mineX = center.x - 7 * TILE_SIZE;
  const mineY = center.y + 4 * TILE_SIZE;
  paintRect(world, mineX, mineY, 14 * TILE_SIZE, 9 * TILE_SIZE, "wall");
  paintRect(world, mineX + 2 * TILE_SIZE, mineY + TILE_SIZE, 10 * TILE_SIZE, 7 * TILE_SIZE, "floorAlt");
  paintRect(world, mineX + 3 * TILE_SIZE, mineY + 2 * TILE_SIZE, 8 * TILE_SIZE, 5 * TILE_SIZE, "path");
  for (let i = 0; i < 28; i += 1) {
    const x = mineX + (2 + Math.random() * 10) * TILE_SIZE;
    const y = mineY + (1.5 + Math.random() * 6.5) * TILE_SIZE;
    const size = 22 + Math.random() * 22;
    const kind = i % 4 === 0 ? "oreBlue" : i % 3 === 0 ? "oreGold" : "rock";
    world.deco.push({ id: uid("mine"), kind, x, y, w: size * 1.25, h: size, collidable: i % 3 !== 1 });
    if (i % 3 !== 1) world.obstacles.push({ x: x - size * 0.45, y: y - size * 0.35, w: size * 0.9, h: size * 0.7, soft: true });
  }
  world.deco.push({ id: uid("minecart"), kind: "mineCart", x: mineX + 9.6 * TILE_SIZE, y: mineY + 6.5 * TILE_SIZE, w: 78, h: 44, collidable: true });
  world.obstacles.push({ x: mineX + 9.0 * TILE_SIZE, y: mineY + 6.15 * TILE_SIZE, w: 92, h: 42, soft: true });
}

function bossNameForWorld(world) {
  const names = { forest: "Gardien du chantier", lab: "Prototype instable", hospital: "Crise logistique", space: "Sentinelle de dôme", coast: "Gardien des marées", urban: "Chef de patrouille" };
  return names[world.biome] || "Gardien de zone";
}

function decorateBossZone(world, zone) {
  paintRect(world, zone.x - 7 * TILE_SIZE, zone.y - 5 * TILE_SIZE, 14 * TILE_SIZE, 10 * TILE_SIZE, "floorAlt");
  paintRect(world, zone.x - 5 * TILE_SIZE, zone.y - 3 * TILE_SIZE, 10 * TILE_SIZE, 6 * TILE_SIZE, "path");
  const decorKinds = world.biome === "forest" ? ["wind", "rock", "oreBlue", "treeBroad"] : world.biome === "lab" ? ["terminal", "crate", "energyPillar", "oreBlue"] : world.biome === "coast" ? ["rockWater", "crate", "treePalm", "buoy"] : ["terminal", "crate", "energyPillar", "rock"];
  for (let i = 0; i < 18; i += 1) {
    const angle = (Math.PI * 2 * i) / 18;
    const radius = 170 + (i % 3) * 34;
    const kind = decorKinds[i % decorKinds.length];
    const x = zone.x + Math.cos(angle) * radius;
    const y = zone.y + Math.sin(angle) * radius;
    const w = kind === "wind" ? 78 : 42 + (i % 2) * 14;
    const h = kind === "wind" ? 118 : 42 + (i % 3) * 10;
    world.deco.push({ id: uid("bossdeco"), kind, x, y, w, h, collidable: kind !== "buoy" });
    if (kind !== "buoy") world.obstacles.push({ x: x - w * 0.35, y: y - h * 0.28, w: w * 0.7, h: h * 0.48, soft: true });
  }
}

function createBossEncounter(world, zoneCenters, hub) {
  const loadout = BIOME_ENEMY_LOADOUTS[world.biome] || BIOME_ENEMY_LOADOUTS.urban;
  const typeId = loadout[(world.levelNumber + 1) % loadout.length] || "juggernaut";
  const type = ENEMY_TYPES.find((entry) => entry.id === typeId) || ENEMY_TYPES[2];
  const zone = { x: world.width * 0.84, y: world.height * 0.76 };
  world.bossZone = zone;
  paintRoad(world, hub, zone, 4);
  decorateBossZone(world, zone);
  const scale = 1 + Math.max(0, world.levelNumber - 1) * 0.18;
  const hp = Math.round((190 + world.levelNumber * 34) * scale);
  world.enemies.push({ id: `boss_${world.levelNumber}`, type, boss: true, elite: true, bossName: bossNameForWorld(world), x: zone.x, y: zone.y, r: type.radius + 15, hp, maxHp: hp, speed: type.speed * 0.64, atk: Math.round((type.atk + 8 + world.levelNumber * 1.5) * scale), range: type.range + 20, vision: 560, ranged: true, skinColor: "#facc15", homeX: zone.x, homeY: zone.y, leash: 760, vx: 0, vy: 0, wanderT: 0, lastAttack: 0, lastSpecial: 0, immuneUntil: 0, facing: "down", moveVX: 0, moveVY: 0 });
}

function createEmptyWorld(scene, regionId = null) {
  const regionConfig = getSceneRegionConfig(scene);
  if (regionConfig) {
    const regionalWorld = createRegionWorld(scene, regionId || regionConfig.start);
    if (regionalWorld) return regionalWorld;
  }
  const tilesW = DEFAULT_WORLD_TILES.w;
  const tilesH = DEFAULT_WORLD_TILES.h;
  const width = tilesW * TILE_SIZE;
  const height = tilesH * TILE_SIZE;
  const biome = deriveBiome(scene.theme);
  const palette = BIOME_PRESETS[biome];

  const world = {
    id: scene.id,
    levelNumber: extractLevelNumber(scene.id),
    scene,
    biome,
    palette,
    tilesW,
    tilesH,
    width,
    height,
    tileData: new Array(tilesW * tilesH).fill("floor"),
    obstacles: [],
    deco: [],
    npcs: [],
    walkers: [],
    merchants: [],
    gate: null,
    enemies: [],
    projectiles: [],
    fx: [],
    loot: [],
    walkerZones: [],
    enemyZones: [],
    safeZones: [],
    enemyRespawn: { interval: 120, nextAt: null, batch: 4 },
    enemyTargetCount: 0,
    spawn: { x: width * 0.5, y: height * 0.55 }
  };

  fillTiles(world, "floor");
  paintPatches(world, "floorAlt", 140, 3, 9);

  const hub = { x: width * 0.5, y: height * 0.55 };
  const zoneCenters = [
    { x: width * 0.23, y: height * 0.24, type: "mine" },
    { x: width * 0.78, y: height * 0.26, type: "forest" },
    { x: width * 0.55, y: height * 0.83, type: "port" }
  ];
  world.walkerZones = zoneCenters.map((zone) => ({ x: zone.x, y: zone.y, type: zone.type, r: 260 }));
  world.enemyZones = zoneCenters.map((zone, index) => ({ x: zone.x + (index === 1 ? 240 : -120), y: zone.y + (index === 2 ? 220 : 40) }));

  for (const zone of zoneCenters) {
    paintRoad(world, hub, zone, 4);
  }
  paintRect(world, hub.x - 8 * TILE_SIZE, hub.y - 6 * TILE_SIZE, 16 * TILE_SIZE, 12 * TILE_SIZE, "path");

  buildBoundaries(world);
  populateStructures(world, zoneCenters, hub);
  decorateMineZone(world, zoneCenters[0]);
  populateDecorations(world, zoneCenters, hub);
  createNpcs(world, scene, zoneCenters);
  createWalkers(world, 8);
  createMerchant(world, hub);
  createGate(world, hub);
  createEnemies(world, 12 + world.levelNumber * 2);
  createBossEncounter(world, zoneCenters, hub);
  return world;
}

function spawnEliteForNpc(npc) {
  const world = state.world;
  if (!world || state.quest.challenges[npc.id]) return;

  const levelScale = 1 + Math.max(0, world.levelNumber - 1) * 0.14;
  const eliteType = ENEMY_TYPES[(npc.factionIndex + 1) % ENEMY_TYPES.length];

  const elite = {
    id: uid("elite"),
    type: eliteType,
    elite: true,
    x: npc.x + 140,
    y: npc.y + 90,
    r: eliteType.radius + 3,
    hp: Math.round(88 * levelScale),
    maxHp: Math.round(88 * levelScale),
    speed: eliteType.speed * 0.9,
    atk: Math.round((eliteType.atk + 4) * levelScale),
    range: eliteType.range + 4,
    vision: eliteType.vision + 120,
    ranged: true,
    skinColor: (BIOME_SKIN_COLORS[world.biome] || BIOME_SKIN_COLORS.urban)[npc.factionIndex % 3],
    spriteSheetPath: getRegionEnemySheetPath(world.regionId || world.region?.type),
    vx: 0,
    vy: 0,
    wanderT: 0,
    lastAttack: 0,
    immuneUntil: 0,
    challengeNpcId: npc.id,
    facing: "down",
    moveVX: 0,
    moveVY: 0
  };

  world.enemies.push(elite);
  state.quest.challenges[npc.id] = { active: true, completed: false, eliteId: elite.id, regionId: npc.regionId || state.currentRegion };
  addNotification(`Quête optionnelle: stabilise la zone de ${npc.name}.`, 3.4, "#ffc857");
}

async function loadScenarioData() {
  let data = null;
  try {
    const response = await fetch("../data/scenario.json?v=50", { cache: "no-cache" });
    data = await response.json();
  } catch (error) {
    console.warn("Impossible de charger scenario.json, fallback utilise.", error);
  }

  try {
    const personaResponse = await fetch("../data/personas.json", { cache: "no-cache" });
    state.personas = await personaResponse.json();
  } catch (error) {
    console.warn("Impossible de charger personas.json, fallback utilise.", error);
    state.personas = [];
  }

  try {
    const worldResponse = await fetch("../data/world.json", { cache: "no-cache" });
    state.worldLore = await worldResponse.json();
  } catch (error) {
    console.warn("Impossible de charger world.json, fallback utilise.", error);
    state.worldLore = null;
  }

  let scenesRaw = data && data.scenes ? data.scenes : null;
  if (!scenesRaw || typeof scenesRaw !== "object") {
    scenesRaw = {
      level_1: {
        id: "level_1",
        theme: "Sacred Forest vs Wind Energy",
        narrative: {
          context: "Conflit entre extraction de lithium pour un projet eolien et preservation d'une forêt sacree.",
          characters: [
            { id: "char_l1_ceo", name: "Marcus Vane", role: "Industrie", bio: "Il defend l'urgence energetique." },
            { id: "char_l1_elder", name: "Elara", role: "Gardienne", bio: "Elle defend la valeur spirituelle de la forêt." },
            { id: "char_l1_gov", name: "Prefet Morel", role: "Arbitre public", bio: "Il rappelle les contraintes politiques." }
          ]
        },
        exits: [
          { id: "EXTRACT", description: "Autoriser l'extraction", target: "level_7" },
          { id: "PROTECT", description: "Sanctuariser la forêt", target: "level_9" }
        ]
      }
    };
  }

  const entries = Object.entries(scenesRaw)
    .map(([id, scene]) => ({ ...scene, id: scene && scene.id ? scene.id : id }))
    .filter((scene) => scene.id && scene.id !== "level_0")
    .sort((a, b) => extractLevelNumber(a.id) - extractLevelNumber(b.id));

  state.scenes = {};
  state.sceneOrder = entries.map((scene) => scene.id);

  for (const scene of entries) {
    if (!scene.narrative) scene.narrative = { context: "", characters: [] };
    scene.theme = fixText(scene.theme || "Dilemme");
    scene.narrative.context = fixText(scene.narrative.context || "");
    if (Array.isArray(scene.narrative.characters)) {
      scene.narrative.characters = scene.narrative.characters.map((character) => ({
        ...character,
        name: fixText(character.name || "Conseiller"),
        role: fixText(character.role || "Perspective"),
        bio: fixText(character.bio || "")
      }));
    } else {
      scene.narrative.characters = [];
    }
    state.scenes[scene.id] = scene;
  }
}

function createClassSelectionUI() {
  DOM.classGrid.innerHTML = "";
  if (DOM.avatarGrid) DOM.avatarGrid.innerHTML = "";
  state.selectedHeroId = state.selectedHeroId || HERO_PRESETS[0].id;
  state.selectedClassId = state.selectedClassId || Object.keys(CLASS_DEFS)[0] || "warrior";

  Object.values(CLASS_DEFS).forEach((cls) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "class-item";
    card.dataset.classId = cls.id;
    card.innerHTML = `<img src="${cls.icon}" alt="${cls.name}"><div><strong>${cls.name}</strong></div><div>${cls.desc}</div>`;
    const selectClass = () => {
      state.selectedClassId = cls.id;
      updateClassAvatarSelectionUI();
      playSfx("uiClick", 0.35);
    };
    
    card.addEventListener("click", (event) => {
      event.preventDefault();
      selectClass();
    });
    DOM.classGrid.appendChild(card);
  });

  updateClassAvatarSelectionUI();
}

function updateClassAvatarSelectionUI() {
  for (const item of DOM.classGrid.querySelectorAll(".class-item")) {
    item.classList.toggle("selected", item.dataset.classId === state.selectedClassId);
    item.setAttribute("aria-pressed",String(item.dataset.classId === state.selectedClassId));
  }
  if (DOM.avatarGrid) {
    for (const item of DOM.avatarGrid.querySelectorAll(".avatar-item")) {
      item.classList.toggle("selected", item.dataset.heroId === state.selectedHeroId);
    }
  }
  const waitingForBoot = state.mode === "class" && !state.readyToStart;
  DOM.startBtn.disabled = !state.selectedClassId || !!state.starting || waitingForBoot;
}


function createEmptyEquipment() {
  return EQUIPMENT_SLOTS.reduce((acc, slot) => {
    acc[slot] = null;
    return acc;
  }, {});
}

function createEmptyTalents(classId = state.selectedClassId || "warrior") {
  const defs = TALENT_DEFS[classId] || TALENT_DEFS.warrior;
  return defs.reduce((acc, def) => {
    acc[def.id] = 0;
    return acc;
  }, {});
}

function chooseWeightedRarity() {
  const entries = Object.entries(RARITIES);
  const total = entries.reduce((sum, [, rarity]) => sum + rarity.weight, 0);
  let roll = Math.random() * total;
  for (const [id, rarity] of entries) {
    roll -= rarity.weight;
    if (roll <= 0) return id;
  }
  return "common";
}

function getEquipmentIconPath(classId, slot) {
  return `./assets/items_generated/${classId || "warrior"}_${slot || "weapon"}.png`;
}

function getItemIconPath(item) {
  if (!item) return null;
  if (item.iconPath) return item.iconPath;
  if (item.kind === "healthPotion") return ITEM_ICON_PATHS.healthPotion;
  if (item.kind === "manaPotion") return ITEM_ICON_PATHS.manaPotion;
  if (item.kind === "equipment") return getEquipmentIconPath(item.classId, item.slot);
  return null;
}

function createEquipmentDrop(enemy, forcedRarity = null) {
  const p = state.player;
  const rarity = forcedRarity || (enemy && enemy.boss ? (Math.random() < 0.25 ? "epic" : "rare") : (enemy && enemy.elite ? (Math.random() < 0.45 ? "epic" : "rare") : chooseWeightedRarity()));
  const slot = EQUIPMENT_SLOTS[Math.floor(Math.random() * EQUIPMENT_SLOTS.length)];
  const level = Math.max(1, state.world.levelNumber + Math.floor(Math.random() * 2));
  const classId = p ? p.classId : "warrior";
  const baseName = (CLASS_GEAR_NAMES[classId] || CLASS_GEAR_NAMES.warrior)[slot];
  const rarityDef = RARITIES[rarity];
  const stats = {};
  const focuses = SLOT_STAT_FOCUS[slot] || ["attack"];
  for (const stat of focuses) {
    const raw = Math.max(1, Math.round((level + 2) * rarityDef.mult * (stat === "attack" ? 0.85 : 1.15)));
    stats[stat] = raw;
  }
  return {
    id: uid("item"), kind: "equipment", slot, classId, level, rarity,
    name: `${rarityDef.label} ${baseName} +${level}`,
    stats, iconColor: rarityDef.color, iconShape: slot,
    iconPath: getEquipmentIconPath(classId, slot),
    value: Math.round(18 * level * rarityDef.mult)
  };
}

function createShopEquipment(slot, rarity = "magic") {
  const p = state.player;
  const classId = p?.classId || "warrior";
  const level = Math.max(1, Math.min(12, Math.max(p?.level || 1, state.world?.levelNumber || 1)));
  const rarityDef = RARITIES[rarity] || RARITIES.magic;
  const baseName = (CLASS_GEAR_NAMES[classId] || CLASS_GEAR_NAMES.warrior)[slot] || "Equipement";
  const stats = {};
  for (const stat of SLOT_STAT_FOCUS[slot] || ["attack"]) {
    const base = stat === "attack" ? 0.95 : 1.2;
    stats[stat] = Math.max(1, Math.round((level + 2) * rarityDef.mult * base));
  }
  return {
    id: uid("shop_item"),
    kind: "equipment",
    slot,
    classId,
    level,
    rarity,
    name: `${rarityDef.label} ${baseName} de boutique +${level}`,
    stats,
    iconColor: rarityDef.color,
    iconShape: slot,
    iconPath: getEquipmentIconPath(classId, slot),
    value: Math.round(20 * level * rarityDef.mult)
  };
}

function getSellValue(item) {
  if (!item) return 0;
  if (item.kind === "equipment") {
    const rarity = RARITIES[item.rarity] || RARITIES.common;
    const base = item.value || Math.round(18 * (item.level || 1) * rarity.mult);
    return Math.max(5, Math.round(base * 0.55));
  }
  if (item.kind === "healthPotion" || item.kind === "manaPotion") return 8;
  return Math.max(1, Math.round((item.value || 2) * 0.5));
}

function canSellItem(item) {
  return !!item && item.kind === "equipment";
}

function statLabel(key) {
  return ({ attack: "Attaque", defense: "Defense", maxHp: "Vie", maxMana: "Mana", maxStamina: "Stamina", speed: "Vitesse" })[key] || key;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);
}

function itemSummary(item) {
  if (!item) return "Vide";
  if (item.kind === "healthPotion") return "Potion soin: restaure de la vie.";
  if (item.kind === "manaPotion") return "Potion mana: restaure du mana.";
  if (item.kind !== "equipment") return item.name || "Objet";
  const stats = Object.entries(item.stats || {}).map(([key, value]) => `${statLabel(key)} +${value}`).join(" | ");
  return `${item.name} (${SLOT_LABELS[item.slot]}) - ${RARITIES[item.rarity].label} - ${stats}`;
}

function itemDetailsHtml(item) {
  if (!item) return "Survole un objet pour voir ses statistiques. Glisse l'objet vers le bon slot pour l'équiper.";
  if (item.kind === "healthPotion" || item.kind === "manaPotion") return `<strong>${escapeHtml(item.name)}</strong><br>${escapeHtml(itemSummary(item))}`;
  const rarity = RARITIES[item.rarity] || RARITIES.common;
  const stats = Object.entries(item.stats || {}).map(([key, value]) => `<li>${statLabel(key)}: +${value}</li>`).join("");
  return `<strong>${escapeHtml(item.name)}</strong><br><span class="rarity-name" style="color:${rarity.color}">${rarity.label}</span> - ${SLOT_LABELS[item.slot]} niv. ${item.level}<ul>${stats}</ul><small>Classe: ${CLASS_DEFS[item.classId]?.name || item.classId}</small>`;
}

function firstEmptyInventorySlot() {
  const p = state.player;
  return p ? p.inventory.findIndex((item) => !item) : -1;
}

function addItemToInventory(item) {
  const p = state.player;
  if (!p) return false;
  const index = firstEmptyInventorySlot();
  if (index < 0) {
    addNotification("Inventaire plein.", 2.2, "#ff8c8c");
    return false;
  }
  p.inventory[index] = item;
  addNotification(`${item.name} ajouté à l'inventaire.`, 2.4, RARITIES[item.rarity]?.color || "#d9eef8");
  renderInventory();
  return true;
}

function getTalentDefs() {
  const p = state.player;
  return p ? (TALENT_DEFS[p.classId] || TALENT_DEFS.warrior) : TALENT_DEFS.warrior;
}

function getTalentRank(id) {
  return state.player?.talents?.[id] || 0;
}

function hasTalent(id) {
  return getTalentRank(id) > 0;
}

function getCooldownReduction() {
  return Math.min(1.25, getTalentRank("cooldown") * 0.18);
}

function getSkillDamageBoost(skillKey) {
  const p = state.player;
  if (!p) return 1;
  const skillLevel = p.skillLevels?.[skillKey] || 1;
  return 1 + Math.max(0, skillLevel - 1) * 0.08;
}

function getTalentBonusStats() {
  const p = state.player;
  const bonus = { attack: 0, defense: 0, maxHp: 0, maxMana: 0, maxStamina: 0, speed: 0 };
  if (!p) return bonus;
  for (const def of getTalentDefs()) {
    const rank = p.talents?.[def.id] || 0;
    if (!rank || !def.stats) continue;
    for (const [key, value] of Object.entries(def.stats)) bonus[key] = (bonus[key] || 0) + value * rank;
  }
  return bonus;
}

function getEffectiveStats() {
  const p = state.player;
  if (!p) return { attack: 0, defense: 0, maxHp: 1, maxMana: 1, maxStamina: 1, speed: 0 };
  const stats = { attack: p.attack, defense: p.defense, maxHp: p.maxHp, maxMana: p.maxMana, maxStamina: p.maxStamina, speed: p.baseSpeed };
  const talentStats = getTalentBonusStats();
  for (const [key, value] of Object.entries(talentStats)) stats[key] = (stats[key] || 0) + value;
  for (const item of Object.values(p.equipment || {})) {
    if (!item || !item.stats) continue;
    for (const [key, value] of Object.entries(item.stats)) stats[key] = (stats[key] || 0) + value;
  }
  return stats;
}

function clampPlayerToEffectiveCaps() {
  const p = state.player;
  if (!p) return;
  const stats = getEffectiveStats();
  p.hp = Math.min(p.hp, stats.maxHp);
  p.mana = Math.min(p.mana, stats.maxMana);
  p.stamina = Math.min(p.stamina, stats.maxStamina);
}

function equipItemToSlot(index, slot) {
  const p = state.player;
  if (!p) return;
  const item = p.inventory[index];
  if (!item || item.kind !== "equipment") return;
  if (slot && item.slot !== slot) {
    addNotification(`Cet objet va dans le slot ${SLOT_LABELS[item.slot]}.`, 2.0, "#ff8c8c");
    return;
  }
  if (item.classId && item.classId !== p.classId) {
    addNotification("Cet objet ne correspond pas a ta classe.", 2.1, "#ff8c8c");
    return;
  }
  const previous = p.equipment[item.slot] || null;
  p.equipment[item.slot] = item;
  p.inventory[index] = previous;
  clampPlayerToEffectiveCaps();
  playSfx("equipWeapon", 0.34);
  addNotification(`${SLOT_LABELS[item.slot]} équipé: ${item.name}`, 2.2, item.iconColor || "#67f0c8");
  updateHud();
  renderInventory();
}

function equipInventoryItem(index) {
  const p = state.player;
  if (!p) return;
  const item = p.inventory[index];
  if (!item) return;
  if (item.kind === "healthPotion") return useHealthPotionFromInventory(index);
  if (item.kind === "manaPotion") return useManaPotionFromInventory(index);
  equipItemToSlot(index, item.slot);
}

function discardInventoryItem(index) {
  const p = state.player;
  if (!p || !p.inventory[index]) return;
  const item = p.inventory[index];
  p.inventory[index] = null;
  addNotification(`${item.name} jete.`, 1.8, "#ff8c8c");
  renderInventory();
}

function unequipSlot(slot) {
  const p = state.player;
  if (!p || !p.equipment[slot]) return;
  const empty = firstEmptyInventorySlot();
  if (empty < 0) return addNotification("Inventaire plein.", 2.0, "#ff8c8c");
  p.inventory[empty] = p.equipment[slot];
  p.equipment[slot] = null;
  clampPlayerToEffectiveCaps();
  playSfx("unequipWeapon", 0.28);
  updateHud();
  renderInventory();
}

function gainXp(amount) {
  const p = state.player;
  if (!p) return;
  p.xp += amount;
  maybeLevelUp();
  updateHud();
}

function createPlayer() {
  const cls = CLASS_DEFS[state.selectedClassId];
  const hero = HERO_PRESETS.find((h) => h.id === state.selectedHeroId) || HERO_PRESETS[0];
  const startMana = cls.id === "mage" ? 130 : cls.id === "hunter" ? 90 : 70;
  return {
    id: uid("player"),
    classId: cls.id,
    className: cls.name,
    heroId: hero.id,
    heroName: hero.label,
    heroColor: hero.color,
    x: state.world.spawn.x,
    y: state.world.spawn.y,
    r: 17,
    dirX: 0,
    dirY: 1,
    facing: "down",
    baseSpeed: cls.speed,
    speed: cls.speed,
    runMultiplier: 1.62,
    maxHp: cls.baseHp,
    hp: cls.baseHp,
    maxStamina: 100,
    stamina: 100,
    staminaRegenRate: 28,
    staminaRegenDelay: 1,
    lastStaminaSpend: -99,
    maxMana: startMana,
    mana: startMana,
    manaRegenRate: cls.id === "mage" ? 30 : 24,
    manaRegenDelay: 1,
    lastManaSpend: -99,
    running: false,
    attack: cls.baseAttack,
    defense: cls.baseDefense,
    level: 1,
    xp: 0,
    xpToNext: 65,
    talentPoints: 0,
    talents: createEmptyTalents(cls.id),
    gold: 50,
    potions: 2,
    manaPotions: 1,
    weaponLevel: 1,
    armorLevel: 1,
    inventory: new Array(INVENTORY_SIZE).fill(null),
    equipment: createEmptyEquipment(),
    skillLevels: { skill1: 1, skill2: 1 },
    unlockedSkills: { skill1: false, skill2: false },
    lastBasic: -99,
    lastSkill1: -99,
    lastSkill2: -99,
    invulnUntil: 0,
    lastResourceWarn: -99
  };
}
function renderInventoryStats() {
  if (!DOM.inventoryStats || !state.player) return;
  const p = state.player;
  const stats = getEffectiveStats();
  DOM.inventoryStats.innerHTML = `<h3>Stats</h3><div class="stats-grid">
    <div class="stat-pill">Lvl<strong>${p.level}</strong></div>
    <div class="stat-pill">Points<strong>${p.talentPoints || 0}</strong></div>
    <div class="stat-pill">Attaque<strong>${Math.round(stats.attack)}</strong></div>
    <div class="stat-pill">Defense<strong>${Math.round(stats.defense)}</strong></div>
    <div class="stat-pill">Vie<strong>${Math.round(stats.maxHp)}</strong></div>
    <div class="stat-pill">Mana<strong>${Math.round(stats.maxMana)}</strong></div>
    <div class="stat-pill">Stamina<strong>${Math.round(stats.maxStamina)}</strong></div>
    <div class="stat-pill">Vitesse<strong>${Math.round(stats.speed)}</strong></div>
  </div>`;
}

function canUnlockTalent(def) {
  const p = state.player;
  if (!p) return false;
  const rank = p.talents?.[def.id] || 0;
  if (rank >= def.max) return false;
  if ((p.talentPoints || 0) <= 0) return false;
  if (def.levelReq && p.level < def.levelReq) return false;
  if (Array.isArray(def.requires) && def.requires.some((id) => (p.talents?.[id] || 0) <= 0)) return false;
  if (def.requiresRank) {
    for (const [id, requiredRank] of Object.entries(def.requiresRank)) {
      if ((p.talents?.[id] || 0) < requiredRank) return false;
    }
  }
  return true;
}

function unlockTalent(id) {
  const p = state.player;
  if (!p) return;
  const def = getTalentDefs().find((node) => node.id === id);
  if (!def || !canUnlockTalent(def)) return;
  p.talentPoints -= 1;
  p.talents[id] = (p.talents[id] || 0) + 1;
  if (def.skill) p.skillLevels[def.skill] = (p.skillLevels[def.skill] || 1) + 1;
  if (def.unlockSkill) p.unlockedSkills[def.unlockSkill] = true;
  const stats = getEffectiveStats();
  p.hp = Math.min(stats.maxHp, p.hp + 9999);
  p.mana = Math.min(stats.maxMana, p.mana + 9999);
  p.stamina = Math.min(stats.maxStamina, p.stamina + 9999);
  addNotification(`Talent appris: ${def.name}`, 2.4, "#ffc857");
  updateHud();
  renderInventory();
  renderGrimoire();
}

function renderTalentTree() {
  if (!DOM.talentGrid || !state.player) return;
  const p = state.player;
  DOM.talentGrid.innerHTML = "";
  if (DOM.talentPoints) DOM.talentPoints.textContent = `${p.talentPoints || 0} point${(p.talentPoints || 0) > 1 ? "s" : ""}`;
  const defs = getTalentDefs();
  const maxX = Math.max(...defs.map((def) => def.x || 1), 4);
  const maxY = Math.max(...defs.map((def) => def.y || 1), 5);
  DOM.talentGrid.style.gridTemplateColumns = `repeat(${maxX}, minmax(190px, 1fr))`;
  DOM.talentGrid.style.gridTemplateRows = `repeat(${maxY}, minmax(116px, auto))`;
  for (const def of defs) {
    const rank = p.talents?.[def.id] || 0;
    const canUnlock = canUnlockTalent(def);
    const maxed = rank >= def.max;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `talent-node ${!canUnlock && !maxed ? "locked" : "available"} ${maxed ? "maxed" : ""}`;
    button.style.gridColumn = String(def.x || 1);
    button.style.gridRow = String(def.y || 1);
    const reqParts = [];
    if (def.levelReq) reqParts.push(`Niv. ${def.levelReq}`);
    if (def.requires?.length) reqParts.push(`Prereq: ${def.requires.map((id) => defs.find((entry) => entry.id === id)?.name || id).join(", ")}`);
    if (def.requiresRank) reqParts.push(`Rang requis: ${Object.entries(def.requiresRank).map(([id, value]) => `${defs.find((entry) => entry.id === id)?.name || id} ${value}`).join(", ")}`);
    button.innerHTML = `<img src="${def.icon}" alt=""><div><strong>${def.name} <span>${rank}/${def.max}</span></strong><small>${def.desc}</small>${reqParts.length ? `<em>${reqParts.join(" • ")}</em>` : ""}</div>`;
    button.title = `${def.name}: ${def.desc}`;
    button.addEventListener("click", () => unlockTalent(def.id));
    DOM.talentGrid.appendChild(button);
  }
}

function skillMeta(skillKey) {
  const p = state.player;
  const defs = getTalentDefs();
  const def = defs.find((node) => node.skill === skillKey || node.unlockSkill === skillKey || node.id === skillKey);
  const fallback = skillKey === "skill1" ? "Compétence F" : "Compétence R";
  return { key: skillKey, label: def?.name || fallback, desc: def?.desc || "Compétence de classe.", icon: def?.icon || `./assets/talents/${skillKey === "skill2" ? "special" : "skill1"}.svg`, unlocked: skillKey === "skill1" ? !!p?.unlockedSkills?.skill1 : !!p?.unlockedSkills?.skill2, levelReq: skillKey === "skill1" ? 3 : (def?.levelReq || 3) };
}

function ensureDefaultHotbar() {
  if (!Array.isArray(state.hotbar) || state.hotbar.length !== 8) state.hotbar = new Array(8).fill(null);
  if (state.hotbar.some(Boolean)) return;
  state.hotbar[0] = { type: "consumable", kind: "healthPotion" };
  state.hotbar[1] = { type: "consumable", kind: "manaPotion" };
  state.hotbar[2] = { type: "skill", skill: "skill1" };
  state.hotbar[3] = { type: "skill", skill: "skill2" };
}

function hotbarEntryInfo(entry) {
  const p = state.player;
  if (!entry || !p) return null;
  if (entry.type === "consumable") {
    const isMana = entry.kind === "manaPotion";
    return { icon: isMana ? ITEM_ICON_PATHS.manaPotion : ITEM_ICON_PATHS.healthPotion, label: isMana ? "Potion mana" : "Potion soin", count: isMana ? p.manaPotions : p.potions, locked: false };
  }
  if (entry.type === "skill") {
    const meta = skillMeta(entry.skill);
    return { icon: meta.icon, label: meta.label, count: meta.unlocked ? "" : "L", locked: !meta.unlocked };
  }
  return null;
}

function setHotbarDragData(event, payload) {
  const json = JSON.stringify(payload);
  event.dataTransfer.setData("application/x-rpg-hotbar", json);
  event.dataTransfer.setData("text/plain", json);
  event.dataTransfer.effectAllowed = "copyMove";
}

function readHotbarDragData(event) {
  const raw = event.dataTransfer.getData("application/x-rpg-hotbar") || event.dataTransfer.getData("text/plain");
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function assignHotbarSlot(slotIndex, payload) {
  if (!payload || slotIndex < 0 || slotIndex >= 8) return;
  ensureDefaultHotbar();
  if (payload.type === "skill") state.hotbar[slotIndex] = { type: "skill", skill: payload.skill };
  else if (payload.type === "consumable") state.hotbar[slotIndex] = { type: "consumable", kind: payload.kind };
  else return;
  renderHotbar();
  addNotification(`Raccourci ${slotIndex + 1} mis à jour.`, 1.6, "#67f0c8");
}

function activateHotbarSlot(slotIndex) {
  ensureDefaultHotbar();
  const entry = state.hotbar[slotIndex];
  if (!entry) return;
  const now = performance.now() / 1000;
  if (entry.type === "consumable") {
    if (entry.kind === "manaPotion") useManaPotion();
    else usePotion();
  } else if (entry.type === "skill") {
    if (entry.skill === "skill2") useSkill2(now);
    else useSkill1(now);
  }
}

function renderHotbar() {
  if (!DOM.hotbar || !state.player) return;
  ensureDefaultHotbar();
  DOM.hotbar.innerHTML = "";
  state.hotbar.forEach((entry, index) => {
    const info = hotbarEntryInfo(entry);
    const button = document.createElement("button");
    button.type = "button";
    button.className = `hotbar-slot ${entry ? "" : "empty"} ${info?.locked ? "locked" : ""}`;
    button.dataset.key = String(index + 1);
    button.title = info ? `${index + 1}: ${info.label}` : `Raccourci ${index + 1}`;
    if (info) button.innerHTML = `<span class="hotbar-key">${index + 1}</span><img src="${info.icon}" alt=""><span class="hotbar-count">${info.count ?? ""}</span>`;
    button.addEventListener("click", () => activateHotbarSlot(index));
    button.addEventListener("dragover", (event) => { event.preventDefault(); button.classList.add("drag-over"); });
    button.addEventListener("dragleave", () => button.classList.remove("drag-over"));
    button.addEventListener("drop", (event) => { event.preventDefault(); button.classList.remove("drag-over"); assignHotbarSlot(index, readHotbarDragData(event)); });
    DOM.hotbar.appendChild(button);
  });
}

function renderSkillBook() {
  if (!DOM.skillGrid || !state.player) return;
  const p = state.player;
  const entries = [
    { type: "consumable", kind: "healthPotion", label: "Potion soin", desc: "Restaure une partie de la vie.", icon: ITEM_ICON_PATHS.healthPotion, count: p.potions, unlocked: true },
    { type: "consumable", kind: "manaPotion", label: "Potion mana", desc: "Restaure une partie du mana.", icon: ITEM_ICON_PATHS.manaPotion, count: p.manaPotions, unlocked: true },
    { type: "skill", skill: "skill1", ...skillMeta("skill1") },
    { type: "skill", skill: "skill2", ...skillMeta("skill2") }
  ];
  DOM.skillGrid.innerHTML = "";
  for (const entry of entries) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `skill-card ${entry.unlocked ? "" : "locked"}`;
    card.draggable = entry.unlocked;
    const lockText = entry.unlocked ? (entry.count !== undefined ? `Stock: ${entry.count}` : "Débloqué") : `Débloqué au niveau ${entry.levelReq}`;
    card.innerHTML = `<img src="${entry.icon}" alt=""><strong>${entry.label}</strong><small>${entry.desc}</small><span>${lockText}</span>`;
    if (entry.unlocked) {
      card.addEventListener("dragstart", (event) => setHotbarDragData(event, entry.type === "skill" ? { type: "skill", skill: entry.skill } : { type: "consumable", kind: entry.kind }));
      card.addEventListener("click", () => { const slot = state.hotbar.findIndex((value) => !value); assignHotbarSlot(slot >= 0 ? slot : 0, entry.type === "skill" ? { type: "skill", skill: entry.skill } : { type: "consumable", kind: entry.kind }); });
    }
    DOM.skillGrid.appendChild(card);
  }
}

function renderGrimoire() { renderSkillBook(); renderTalentTree(); renderHotbar(); }
function openGrimoire() { if (!state.player) return; state.overlay = "grimoire"; renderGrimoire(); DOM.grimoirePanel?.classList.remove("hidden"); }
function closeGrimoire() {
  DOM.grimoirePanel?.classList.add("hidden");
  if (state.overlay === "grimoire") state.overlay = null;
  if (state.paused && state.mode === "running") state.paused = false;
}

function openTalentGrimoire() {
  if (!state.player) return;
  closeAllPanels();
  state.paused = true;
  state.overlay = "grimoire";
  renderGrimoire();
  DOM.grimoirePanel?.classList.remove("hidden");
  addNotification("Point de talent: choisis une amélioration dans le grimoire.", 2.6, "#facc15");
}

function renderInventory() {
  if (!state.player || !DOM.inventoryGrid) return;
  const p = state.player;
  const stats = getEffectiveStats();
  DOM.inventoryGrid.innerHTML = "";
  p.inventory.forEach((item, index) => {
    const cell = document.createElement("div");
    cell.className = "inventory-cell";
    if (item) {
      const button = document.createElement("button");
      button.type = "button";
      button.draggable = true;
      button.className = `inventory-item rarity-${item.rarity || "common"}`;
      button.title = itemSummary(item);
      const icon = getItemIconPath(item);
      button.innerHTML = `${icon ? `<img class="item-img" src="${icon}" alt="">` : `<div class="inventory-icon" style="background:${item.iconColor || "#8aa0ad"}"></div>`}<span>${item.kind === "equipment" ? SLOT_LABELS[item.slot] : "Conso"}</span><strong>${escapeHtml(item.name)}</strong><span class="inventory-delete" role="button" aria-label="Jeter">x</span>`;
      button.addEventListener("click", () => equipInventoryItem(index));
      button.addEventListener("mouseenter", () => { if (DOM.itemTooltip) DOM.itemTooltip.innerHTML = itemDetailsHtml(item); });
      button.addEventListener("dragstart", (event) => {
        event.dataTransfer.setData("text/plain", String(index));
        if (item.kind === "healthPotion" || item.kind === "manaPotion") setHotbarDragData(event, { type: "consumable", kind: item.kind });
        else event.dataTransfer.effectAllowed = "move";
      });
      button.querySelector(".inventory-delete")?.addEventListener("click", (event) => {
        event.stopPropagation();
        discardInventoryItem(index);
      });
      cell.appendChild(button);
    }
    DOM.inventoryGrid.appendChild(cell);
  });
  if (DOM.inventoryPlayerPreview) {
    const icon = CLASS_DEFS[p.classId].icon;
    DOM.inventoryPlayerPreview.innerHTML = `<div><img src="${icon}" alt="${p.className}"><strong>${p.heroName}</strong><span>${p.className} niv. ${p.level}</span><span>XP ${Math.round(p.xp)}/${Math.round(p.xpToNext)}</span></div>`;
  }
  renderInventoryStats();
  if (DOM.equipmentSlots) {
    for (const button of DOM.equipmentSlots.querySelectorAll(".equipment-slot")) {
      const slot = button.dataset.slot;
      const item = p.equipment[slot];
      const icon = getItemIconPath(item);
      button.className = `equipment-slot ${item ? `rarity-${item.rarity}` : ""}`;
      button.title = itemSummary(item);
      button.dataset.accept = "true";
      button.innerHTML = `<span>${SLOT_LABELS[slot]}</span>${icon ? `<img class="item-img" src="${icon}" alt="">` : ""}<strong>${item ? escapeHtml(item.name) : "Vide"}</strong>`;
      button.onclick = () => unequipSlot(slot);
      button.ondragover = (event) => { event.preventDefault(); button.classList.add("drag-over"); };
      button.ondragleave = () => button.classList.remove("drag-over");
      button.ondrop = (event) => {
        event.preventDefault();
        button.classList.remove("drag-over");
        const index = Number(event.dataTransfer.getData("text/plain"));
        if (Number.isFinite(index)) equipItemToSlot(index, slot);
      };
    }
  }
  if (DOM.inventoryTrash) {
    DOM.inventoryTrash.ondragover = (event) => { event.preventDefault(); DOM.inventoryTrash.classList.add("drag-over"); };
    DOM.inventoryTrash.ondragleave = () => DOM.inventoryTrash.classList.remove("drag-over");
    DOM.inventoryTrash.ondrop = (event) => {
      event.preventDefault();
      DOM.inventoryTrash.classList.remove("drag-over");
      const index = Number(event.dataTransfer.getData("text/plain"));
      if (Number.isFinite(index)) discardInventoryItem(index);
    };
  }
  renderHotbar();
  if (state.overlay === "merchant") renderMerchant();
  if (DOM.inventoryDetails) {
    DOM.inventoryDetails.textContent = `Soin: ${p.potions} | Mana: ${p.manaPotions} | Inventaire: ${p.inventory.filter(Boolean).length}/${INVENTORY_SIZE}`;
  }
}

function openInventory() {
  if (!state.player) return;
  state.overlay = "inventory";
  renderInventory();
  DOM.inventoryPanel.classList.remove("hidden");
}

function closeInventory() {
  DOM.inventoryPanel.classList.add("hidden");
  if (state.overlay === "inventory") state.overlay = null;
}


function showTutorialStep(index = 0) {
  state.tutorial.active = true;
  state.tutorial.step = clamp(index, 0, TUTORIAL_STEPS.length - 1);
  state.overlay = "tutorial";
  const step = TUTORIAL_STEPS[state.tutorial.step];
  DOM.tutorialTitle.textContent = fixText(step.title);
  DOM.tutorialBody.textContent = fixText(step.body);
  DOM.tutorialAction.dataset.code=step.keys[0];
  if(matchMedia("(pointer:coarse)").matches){
    DOM.tutorialBody.textContent=[
      "Garde le pouce sur une flèche à gauche pour marcher. Le personnage reste tourné dans la dernière direction.",
      "Maintiens Courir avec le pouce droit pendant que tu avances. Relâche pour récupérer de l’endurance.",
      "Oriente-toi vers la cible et maintiens Attaquer à droite pour enchaîner les coups.",
      "Au niveau 3, débloque tes techniques dans Talents. Utilise ensuite les boutons F et R.",
      "Ouvre Sac pour retrouver tes objets et tes potions. Quêtes te rappelle les objectifs en cours.",
      "Approche-toi d’un conseiller, d’un marchand ou de la porte, puis touche Agir.",
      "Pause interrompt la partie et donne accès au son. Reprendre te ramène sur la carte."
    ][state.tutorial.step];
    DOM.tutorialAction.textContent=state.tutorial.step===6?"Entrer dans la vallée":"Suivant →";
  }else DOM.tutorialAction.textContent=fixText(step.label);
  DOM.tutorialProgress.textContent = `${state.tutorial.step + 1}/${TUTORIAL_STEPS.length}`;
  DOM.tutorialPanel.classList.remove("hidden");
}

function finishTutorial() {
  state.tutorial.active = false;
  state.overlay = null;
  DOM.tutorialPanel.classList.add("hidden");
  addNotification("Tutoriel terminé. Explore, combats, puis parle aux conseillers.", 3.2, "#67f0c8");
}

function handleTutorialInput(event) {
  const step = TUTORIAL_STEPS[state.tutorial.step];
  if (!step || !step.keys.includes(event.code)) return false;
  event.preventDefault();
  state.keysDown.clear();
  if (state.tutorial.step >= TUTORIAL_STEPS.length - 1) finishTutorial();
  else showTutorialStep(state.tutorial.step + 1);
  return true;
}

function resetQuestProgress() {
  state.quest.talked = new Set();
  state.quest.seals = new Set();
  state.quest.challenges = {};
  state.quest.regionProgress = {};
  state.quest.journalEntries = [];
  state.quest.acceptedQuests = {};
  state.quest.trackedQuestId = null;
  state.quest.rewarded = new Set();
  state.quest.voteUnlocked = false;
}

function closeAllPanels() {
  DOM.chatPanel.classList.add("hidden");
  DOM.votePanel.classList.add("hidden");
  DOM.pausePanel.classList.add("hidden");
  DOM.grimoirePanel?.classList.add("hidden");
  DOM.merchantPanel.classList.add("hidden");
  DOM.inventoryPanel.classList.add("hidden");
  DOM.guidePanel.classList.add("hidden");
  DOM.questPanel?.classList.add("hidden");
  DOM.tutorialPanel.classList.add("hidden");
  state.overlay = null;
  state.chatNpc = null;
}

function computeObjectiveText() {
  const config = getSceneRegionConfig();
  if (config) {
    const required = getRequiredFactionRegions();
    const heard = requiredFactionTalkCount();
    const current = getRegionDefinition(state.currentRegion) || state.world?.region;
    if (!allRequiredFactionsHeard()) {
      return `${current?.shortLabel || "Carte"}: ecouter les factions (${heard}/${required.length}) | J journal`;
    }
    return state.currentRegion === config.start
      ? "Parler au Maitre du village pour voter"
      : "Retourner au village pour le conseil final";
  }

  const totalTalk = state.world ? state.world.npcs.length : 0;
  const talked = state.quest.talked.size;
  const seals = state.quest.seals.size;
  if (talked < totalTalk) return `Parler aux conseillers (${talked}/${totalTalk})`;
  if (seals < totalTalk) return `Stabiliser les zones de combat (${seals}/${totalTalk})`;
  return "Retourner a la porte pour voter";
}

function setResourceBar(fillNode, textNode, value, maxValue) {
  if (!fillNode || !textNode) return;
  const safeMax = Math.max(1, maxValue);
  const ratio = Math.max(0, Math.min(1, value / safeMax));
  fillNode.style.width = `${(ratio * 100).toFixed(1)}%`;
  textNode.textContent = `${Math.round(value)}/${Math.round(safeMax)}`;
}

function updateHud() {
  if (!state.player || !state.currentScene) return;
  const p = state.player;
  const stats = getEffectiveStats();
  if (DOM.hudScene) DOM.hudScene.textContent = `Niveau: ${state.currentScene.id.replace("level_", "")}/50`;
  if (DOM.hudClass) DOM.hudClass.textContent = `${p.className}`;
  if (DOM.hudLevel) {
    DOM.hudLevel.innerHTML = `Lvl: <strong>${p.level}</strong>${(p.talentPoints || 0) > 0 ? `<button type="button" class="talent-plus" data-open-talents title="Points à dépenser dans le grimoire">+${p.talentPoints}</button>` : ""}`;
    DOM.hudLevel.classList.toggle("has-talent", (p.talentPoints || 0) > 0);
  }
  if (DOM.hudGold) DOM.hudGold.textContent = `Or: ${Math.round(p.gold)} | Potions: ${p.potions}/${p.manaPotions}`;
  setResourceBar(DOM.barHpFill, DOM.barHpText, p.hp, stats.maxHp);
  setResourceBar(DOM.barStaminaFill, DOM.barStaminaText, p.stamina, stats.maxStamina);
  setResourceBar(DOM.barManaFill, DOM.barManaText, p.mana, stats.maxMana);
  setResourceBar(DOM.barXpFill, DOM.barXpText, p.xp, p.xpToNext);
  if (DOM.barXpText) DOM.barXpText.textContent = `${Math.round(p.xp)} / ${Math.round(p.xpToNext)} XP`;
}

function showLevelUpAnimation(level) {
  if (!DOM.hudLevel) return;
  DOM.hudLevel.classList.remove("level-bump");
  void DOM.hudLevel.offsetWidth;
  DOM.hudLevel.classList.add("level-bump");
  const root = document.getElementById("game-root") || document.body;
  const pop = document.createElement("button");
  pop.className = "level-up-pop";
  pop.type = "button";
  pop.setAttribute("title", "Ouvrir le grimoire");
  pop.innerHTML = `<strong>NIVEAU ${level}</strong><span>+1 talent</span>`;
  const open = () => openTalentGrimoire();
  pop.addEventListener("click", open);
  root.appendChild(pop);
  window.setTimeout(() => pop.remove(), 4200);
}

function openTalentPointGuide() {
  if (!state.player || state.ui.talentTutorialShown) return;
  state.ui.talentTutorialShown = true;
  state.paused = true;
  state.overlay = "grimoire";
  renderGrimoire();
  DOM.grimoirePanel?.classList.remove("hidden");
  addNotification("Nouveau point de talent: choisis une amélioration dans le grimoire. Le jeu est en pause pendant que tu testes.", 6, "#facc15");
}

function updateGuideText() {
  if (!state.currentScene) {
    DOM.guideText.textContent = "Choisis ton heros et ta classe pour commencer.";
    return;
  }
  const config = getSceneRegionConfig();
  if (config) {
    const region = getRegionDefinition(state.currentRegion);
    DOM.guideText.textContent = `${computeObjectiveText()}. Carte actuelle: ${region?.label || "région"}. Le dilemme reste ouvert: aucune faction n'a automatiquement raison. Ouvre le journal avec J si tu es perdu.`;
    return;
  }
  DOM.guideText.textContent = `${computeObjectiveText()}. Dilemme: ${state.currentScene.theme}.`;
}

function startGameAtScene(sceneId = "level_1") {
  state.selectedClassId = state.selectedClassId || Object.keys(CLASS_DEFS)[0] || "warrior";
  const scene = state.scenes[sceneId] || state.scenes[state.sceneOrder[0]];
  if (!scene) {
    state.starting = false;
    updateClassAvatarSelectionUI();
    return false;
  }
  state.currentScene = scene;
  resetQuestProgress();
  const config = getSceneRegionConfig(scene);
  state.currentRegion = config ? config.start : null;
  state.world = createEmptyWorld(scene, state.currentRegion);
  state.player = createPlayer();
  if (state.currentRegion) registerRegionVisit(state.currentRegion);
  state.mode = "running";
  state.overlay = null;
  DOM.classPanel.classList.add("hidden");
  DOM.startBtn.disabled = false;
  state.starting = false;
  updateHud();
  updateGuideText();
  ensureDefaultHotbar();
  renderInventory();
  renderHotbar();
  renderQuestJournal();
  showTutorialStep(0);

  return true;
}

function loadSceneById(sceneId, keepPlayerProgress = true) {
  const scene = state.scenes[sceneId];
  if (!scene) return;

  state.currentScene = scene;
  resetQuestProgress();
  const config = getSceneRegionConfig(scene);
  state.currentRegion = config ? config.start : null;
  state.world = createEmptyWorld(scene, state.currentRegion);
  if (state.currentRegion) registerRegionVisit(state.currentRegion);

  if (keepPlayerProgress && state.player) {
    state.player.x = state.world.spawn.x;
    state.player.y = state.world.spawn.y;
    const stats = getEffectiveStats();
    state.player.hp = stats.maxHp;
    state.player.stamina = stats.maxStamina;
    state.player.mana = stats.maxMana;
  } else {
    state.player = createPlayer();
  }

  state.mode = "running";
  state.overlay = null;
  closeAllPanels();
  updateHud();
  updateGuideText();
  ensureDefaultHotbar();
  renderInventory();
  renderHotbar();
  addNotification(`Nouveau niveau: ${scene.id.toUpperCase()} - ${scene.theme}`, 3.3, "#67f0c8");
}

function togglePause(force) {
  if (state.mode !== "running") return;
  state.paused = typeof force === "boolean" ? force : !state.paused;
  if (state.paused) {
    state.overlay = "pause";
    DOM.pausePanel.classList.remove("hidden");
  } else {
    if (state.overlay === "pause") state.overlay = null;
    DOM.pausePanel.classList.add("hidden");
  }
}


function closeOverlayWithEscape() {
  if (state.overlay === "classChange") {
    DOM.classPanel.classList.add("hidden");
    DOM.startBtn.textContent = "Démarrer";
    state.paused = false;
    state.overlay = null;
    return true;
  }
  if (state.overlay === "chat") { closeChat(); return true; }
  if (state.overlay === "merchant") { closeMerchant(); return true; }
  if (state.overlay === "inventory") { closeInventory(); return true; }
  if (state.overlay === "grimoire") { closeGrimoire(); return true; }
  if (state.overlay === "journal") { closeQuestJournal(); return true; }
  if (state.overlay === "vote") { closeVotePanel(); return true; }
  if (state.overlay === "pause" || state.paused) { togglePause(false); return true; }
  if (!DOM.guidePanel.classList.contains("hidden")) { DOM.guidePanel.classList.add("hidden"); return true; }
  return false;
}

function openGuide() {
  const hidden = DOM.guidePanel.classList.contains("hidden");
  if (hidden) DOM.guidePanel.classList.remove("hidden");
  else DOM.guidePanel.classList.add("hidden");
}

function circleRectIntersect(cx, cy, r, rect) {
  const nearestX = clamp(cx, rect.x, rect.x + rect.w);
  const nearestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy < r * r;
}


function pointInEnemySafeZone(world, x, y, margin = 0) {
  if (!world?.safeZones?.length) return false;
  return world.safeZones.some((zone) => {
    if (!zone.enemyFree) return false;
    if (zone.r) return Math.hypot(x - zone.x, y - zone.y) <= zone.r + margin;
    if (typeof zone.x === "number" && typeof zone.y === "number" && typeof zone.w === "number" && typeof zone.h === "number") {
      return x >= zone.x - margin && x <= zone.x + zone.w + margin && y >= zone.y - margin && y <= zone.y + zone.h + margin;
    }
    return false;
  });
}

function pushEnemyOutOfSafeZones(enemy, world = state.world) {
  if (!world?.safeZones?.length || enemy.boss) return false;
  let pushed = false;
  for (const zone of world.safeZones) {
    if (!zone.enemyFree || !zone.r) continue;
    const dx = enemy.x - zone.x;
    const dy = enemy.y - zone.y;
    const minDist = zone.r + (enemy.r || 12) + 8;
    const dist = Math.hypot(dx, dy);
    if (dist >= minDist) continue;
    const nx = dist > 0.001 ? dx / dist : 1;
    const ny = dist > 0.001 ? dy / dist : 0;
    enemy.x = clamp(zone.x + nx * minDist, (enemy.r || 12), world.width - (enemy.r || 12));
    enemy.y = clamp(zone.y + ny * minDist, (enemy.r || 12), world.height - (enemy.r || 12));
    enemy.vx = nx;
    enemy.vy = ny;
    enemy.wanderT = 0.25;
    pushed = true;
  }
  return pushed;
}

function scheduleEnemyRespawn(world = state.world, now = performance.now() / 1000) {
  if (!world?.enemyRespawn) return;
  const next = now + (world.enemyRespawn.interval || 120);
  world.enemyRespawn.nextAt = world.enemyRespawn.nextAt ? Math.min(world.enemyRespawn.nextAt, next) : next;
}

function countAliveRespawnableEnemies(world = state.world) {
  if (!world?.enemies) return 0;
  return world.enemies.filter((enemy) => enemy.hp > 0 && !enemy.boss && !enemy.elite && !enemy.challengeNpcId).length;
}

function updateEnemyRespawns(now) {
  const world = state.world;
  if (!world?.enemyRespawn || !world.enemyTargetCount) return;
  if (!world.enemyRespawn.nextAt || now < world.enemyRespawn.nextAt) return;
  const alive = countAliveRespawnableEnemies(world);
  const missing = Math.max(0, world.enemyTargetCount - alive);
  if (missing > 0) {
    const batch = Math.min(missing, world.enemyRespawn.batch || missing);
    createEnemies(world, batch, { setTarget: false, respawn: true });
  }
  const stillMissing = Math.max(0, world.enemyTargetCount - countAliveRespawnableEnemies(world));
  world.enemyRespawn.nextAt = stillMissing > 0 ? now + 12 : null;
}

function moveEntityWithCollision(entity, dx, dy) {
  if (!state.world) return;
  const moveAxis = (axis, delta) => {
    if (!delta) return;
    entity[axis] += delta;
    const r = entity.r || 10;
    entity.x = clamp(entity.x, r, state.world.width - r);
    entity.y = clamp(entity.y, r, state.world.height - r);

    for (const obstacle of state.world.obstacles) {
      if (circleRectIntersect(entity.x, entity.y, r, obstacle)) {
        if (axis === "x") {
          if (delta > 0) entity.x = obstacle.x - r;
          else entity.x = obstacle.x + obstacle.w + r;
        } else if (delta > 0) entity.y = obstacle.y - r;
        else entity.y = obstacle.y + obstacle.h + r;
      }
    }
  };

  moveAxis("x", dx);
  moveAxis("y", dy);
}

function canShowResourceWarning(player, now) {
  return now - player.lastResourceWarn > 0.8;
}

function consumeStamina(amount, now, showWarning) {
  const p = state.player;
  if (!p) return false;
  if (p.stamina < amount) {
    if (showWarning && canShowResourceWarning(p, now)) {
      addNotification("Stamina insuffisante.", 1.3, "#ffc857");
      p.lastResourceWarn = now;
    }
    return false;
  }
  p.stamina = Math.max(0, p.stamina - amount);
  p.lastStaminaSpend = now;
  return true;
}

function consumeMana(amount, now, showWarning) {
  const p = state.player;
  if (!p) return false;
  if (p.mana < amount) {
    if (showWarning && canShowResourceWarning(p, now)) {
      addNotification("Mana insuffisant.", 1.3, "#8ac7ff");
      p.lastResourceWarn = now;
    }
    return false;
  }
  p.mana = Math.max(0, p.mana - amount);
  p.lastManaSpend = now;
  return true;
}


function regenResources(dt, now) {
  const p = state.player;
  if (!p) return;
  const stats = getEffectiveStats();
  if (now - p.lastStaminaSpend >= p.staminaRegenDelay) {
    p.stamina = Math.min(stats.maxStamina, p.stamina + p.staminaRegenRate * dt);
  }
  if (now - p.lastManaSpend >= p.manaRegenDelay) {
    p.mana = Math.min(stats.maxMana, p.mana + p.manaRegenRate * dt);
  }
}



function updatePlayer(dt, now) {
  const p = state.player;
  if (!p || state.overlay) return;
  const stats = getEffectiveStats();

  let moveX = 0;
  let moveY = 0;
  if (state.keysDown.has("KeyW") || state.keysDown.has("ArrowUp")) moveY -= 1;
  if (state.keysDown.has("KeyS") || state.keysDown.has("ArrowDown")) moveY += 1;
  if (state.keysDown.has("KeyA") || state.keysDown.has("ArrowLeft")) moveX -= 1;
  if (state.keysDown.has("KeyD") || state.keysDown.has("ArrowRight")) moveX += 1;

  const isMoving = moveX !== 0 || moveY !== 0;
  if (isMoving) {
    const rawMoveX = moveX;
    const rawMoveY = moveY;
    const len = Math.hypot(moveX, moveY) || 1;
    moveX /= len;
    moveY /= len;
    p.dirX = moveX;
    p.dirY = moveY;

    if (Math.abs(rawMoveX) > 0 && Math.abs(rawMoveY) > 0) {
      p.facing = `${rawMoveY > 0 ? "down" : "up"}${rawMoveX > 0 ? "Right" : "Left"}`;
    } else if (Math.abs(rawMoveX) > 0) {
      p.facing = rawMoveX > 0 ? "right" : "left";
    } else if (Math.abs(rawMoveY) > 0) {
      p.facing = rawMoveY > 0 ? "down" : "up";
    }
  }

  const wantsSprint = state.keysDown.has("ShiftLeft") || state.keysDown.has("ShiftRight");
  let speedMultiplier = 1;
  p.running = false;
  if (isMoving && wantsSprint && consumeStamina(RESOURCE_RULES.runStaminaPerSecond * dt, now, false)) {
    speedMultiplier = p.runMultiplier;
    p.running = true;
  }

  moveEntityWithCollision(p, moveX * stats.speed * speedMultiplier * dt, moveY * stats.speed * speedMultiplier * dt);
  collectNearbyLoot();
  if (state.keysDown.has("Space")) tryBasicAttack(now);
}


function spawnProjectile(projectile) {
  state.world.projectiles.push({ id: uid("proj"), ...projectile });
}

function spawnFx(x, y, imagePath, ttl, size) {
  state.world.fx.push({ id: uid("fx"), x, y, imagePath, ttl, baseTtl: ttl, size });
}

function applyDamageToEnemy(enemy, rawDamage) {
  if (enemy.hp <= 0) return;
  const damage = Math.max(1, Math.round(rawDamage));
  enemy.hp -= damage;
  playSfx(getPlayerImpactSoundKey(enemy), enemy.elite || enemy.boss ? 0.42 : 0.26);
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    onEnemyDefeated(enemy);
  }
}

function damageEnemiesInCircle(x, y, radius, damage, knockback = 40, stun = 0) {
  const enemies = state.world.enemies;
  let hitCount = 0;
  const now = performance.now() / 1000;

  for (const enemy of enemies) {
    if (enemy.hp <= 0) continue;
    const d = Math.hypot(enemy.x - x, enemy.y - y);
    if (d > radius + enemy.r) continue;
    applyDamageToEnemy(enemy, damage, now);
    const nx = (enemy.x - x) / (d || 1);
    const ny = (enemy.y - y) / (d || 1);
    moveEntityWithCollision(enemy, nx * knockback, ny * knockback);
    if (stun > 0) enemy.immuneUntil = Math.max(enemy.immuneUntil, now + stun);
    hitCount += 1;
  }

  return hitCount;
}


function consumeSkillResources(skillKey, now) {
  const p = state.player;
  if (!p) return false;
  let manaCost = (skillKey === "skill1" ? RESOURCE_RULES.skill1Mana : RESOURCE_RULES.skill2Mana)[p.classId] || 0;
  let staminaCost = RESOURCE_RULES.skillStamina[p.classId]?.[skillKey] || 0;
  if (p.classId === "mage") manaCost = Math.max(0, Math.round(manaCost * (1 - Math.min(0.32, getTalentRank("manaRegen") * 0.08))));
  if (p.classId === "warrior") staminaCost = Math.max(0, Math.round(staminaCost * (1 - Math.min(0.3, getTalentRank("staminaSurge") * 0.08))));
  if (p.mana < manaCost) {
    if (canShowResourceWarning(p, now)) { addNotification("Mana insuffisant.", 1.3, "#8ac7ff"); p.lastResourceWarn = now; }
    return false;
  }
  if (p.stamina < staminaCost) {
    if (canShowResourceWarning(p, now)) { addNotification("Stamina insuffisante.", 1.3, "#ffc857"); p.lastResourceWarn = now; }
    return false;
  }
  if (manaCost > 0) consumeMana(manaCost, now, false);
  if (staminaCost > 0) consumeStamina(staminaCost, now, false);
  return true;
}
function tryBasicAttack(now) {
  const p = state.player;
  const cls = CLASS_DEFS[p.classId];
  const stats = getEffectiveStats();
  const cooldown = cls.id === "warrior" ? 0.48 : 0.34;
  if (now - p.lastBasic < cooldown) return;
  const staminaCost = RESOURCE_RULES.basicStamina[p.classId] || 0;
  const manaCost = RESOURCE_RULES.basicMana[p.classId] || 0;
  if (staminaCost > 0 && !consumeStamina(staminaCost, now, true)) return;
  if (manaCost > 0 && !consumeMana(manaCost, now, true)) return;
  p.lastBasic = now;
  playSfx(getPlayerAttackSoundKey(), 0.24);

  if (cls.basicKind === "melee") {
    const center = { x: p.x + p.dirX * 48, y: p.y + p.dirY * 48 };
    const damage = Math.round(stats.attack + p.level * 1.2);
    damageEnemiesInCircle(center.x, center.y, 48, damage, 36);
    spawnFx(center.x, center.y, FX_PATHS.slash_warrior, 0.2, 78);
  } else {
    const baseDamage = Math.round(stats.attack + p.level * 1.1);
    const kind = p.classId === "mage" ? "orb" : "arrow";
    spawnProjectile({
      from: "player",
      kind,
      x: p.x + p.dirX * 24,
      y: p.y + p.dirY * 24,
      vx: p.dirX * 480,
      vy: p.dirY * 480,
      dmg: baseDamage,
      ttl: 1.6,
      r: p.classId === "mage" ? 10 : 7,
      color: p.classId === "mage" ? "#8b5cf6" : "#65a30d"
    });
  }
}



function useSkill1(now) {
  const p = state.player;
  if (!p) return;
  if (!p.unlockedSkills?.skill1) {
    addNotification("Skill F verrouille: atteins le niveau 3 pour le debloquer dans le grimoire.", 2.4, "#c084fc");
    return;
  }
  const stats = getEffectiveStats();
  const cooldown = Math.max(0.85, 2.3 - Math.min(0.8, (p.skillLevels.skill1 - 1) * 0.08) - getCooldownReduction());
  if (now - p.lastSkill1 < cooldown) return;
  if (!consumeSkillResources("skill1", now)) return;
  p.lastSkill1 = now;
  playSfx(getPlayerAttackSoundKey(), 0.3);
  const boost = getSkillDamageBoost("skill1");

  if (p.classId === "warrior") {
    moveEntityWithCollision(p, p.dirX * 56, p.dirY * 56);
    const hit = { x: p.x + p.dirX * 42, y: p.y + p.dirY * 42 };
    const damage = Math.round(stats.attack * (1.72 + getTalentRank("whirlwind") * 0.18) * boost);
    const hits = damageEnemiesInCircle(hit.x, hit.y, 60, damage, 78, 0.72);
    spawnFx(hit.x, hit.y, FX_PATHS.slash_warrior, 0.34, 110);
    if (hasTalent("whirlwind")) {
      const extraHits = damageEnemiesInCircle(p.x, p.y, 78 + getTalentRank("whirlwind") * 18, Math.round(stats.attack * 1.05 * boost), 58, 0.35);
      spawnFx(p.x, p.y, FX_PATHS.slash_warrior, 0.38, 136 + getTalentRank("whirlwind") * 18);
      if (hasTalent("lifesteal") && hits + extraHits > 0) p.hp = Math.min(getEffectiveStats().maxHp, p.hp + getTalentRank("lifesteal") * 4);
    } else if (hasTalent("lifesteal") && hits > 0) {
      p.hp = Math.min(getEffectiveStats().maxHp, p.hp + getTalentRank("lifesteal") * 3);
    }
  } else if (p.classId === "mage") {
    const fireball = hasTalent("fireball");
    const chain = getTalentRank("chainLightning");
    const splash = fireball ? 74 + getTalentRank("fireball") * 18 : 54;
    spawnProjectile({
      from: "player",
      kind: fireball ? "fireball" : "arcane",
      x: p.x + p.dirX * 20,
      y: p.y + p.dirY * 20,
      vx: p.dirX * (fireball ? 330 : 360),
      vy: p.dirY * (fireball ? 330 : 360),
      dmg: Math.round(stats.attack * (fireball ? 2.35 : 1.9) * boost),
      ttl: 2.0,
      r: fireball ? 18 : 14,
      color: fireball ? "#fb923c" : "#d946ef",
      splash,
      chain
    });
    spawnFx(p.x + p.dirX * 30, p.y + p.dirY * 30, FX_PATHS.burst_mage, 0.34, fireball ? 118 : 96);
  } else {
    const explosive = hasTalent("explosiveArrow");
    const poison = hasTalent("poisonArrow");
    const spread = [-0.18, 0, 0.18];
    for (const angleOffset of spread) {
      const angle = Math.atan2(p.dirY, p.dirX) + angleOffset;
      const centerArrow = Math.abs(angleOffset) < 0.01;
      spawnProjectile({
        from: "player",
        kind: poison ? "poison_arrow" : "arrow",
        x: p.x,
        y: p.y,
        vx: Math.cos(angle) * 530,
        vy: Math.sin(angle) * 530,
        dmg: Math.round(stats.attack * (1.18 + getTalentRank("explosiveArrow") * 0.12 + getTalentRank("poisonArrow") * 0.1) * boost),
        ttl: 1.65,
        r: centerArrow && explosive ? 8 : 6,
        color: poison ? "#22c55e" : "#84cc16",
        splash: centerArrow && explosive ? 48 + getTalentRank("explosiveArrow") * 18 : (poison ? 28 : 0)
      });
    }
    spawnFx(p.x + p.dirX * 34, p.y + p.dirY * 34, FX_PATHS.slash_hunter, 0.26, 92);
  }
  updateHud();
}


function useSkill2(now) {
  const p = state.player;
  if (!p) return;
  if (!p.unlockedSkills || !p.unlockedSkills.skill2) {
    addNotification("Skill R verrouille: debloque le talent special dans le grimoire.", 2.2, "#c084fc");
    return;
  }
  const stats = getEffectiveStats();
  const cooldown = Math.max(1.15, 3.6 - Math.min(1.2, (p.skillLevels.skill2 - 1) * 0.12) - getCooldownReduction());
  if (now - p.lastSkill2 < cooldown) return;
  if (!consumeSkillResources("skill2", now)) return;
  p.lastSkill2 = now;
  playSfx(getPlayerAttackSoundKey(), 0.34);
  const boost = getSkillDamageBoost("skill2");

  if (p.classId === "warrior") {
    const ultimate = hasTalent("ultimate");
    const radius = ultimate ? 148 : 84;
    const damage = Math.round(stats.attack * (ultimate ? 3.25 : 2.2) * boost);
    const hits = damageEnemiesInCircle(p.x, p.y, radius, damage, ultimate ? 126 : 88, ultimate ? 0.85 : 0.3);
    spawnFx(p.x, p.y, FX_PATHS.slash_warrior, ultimate ? 0.58 : 0.38, ultimate ? 220 : 128);
    if (hasTalent("lifesteal") && hits > 0) p.hp = Math.min(getEffectiveStats().maxHp, p.hp + getTalentRank("lifesteal") * (ultimate ? 9 : 5));
  } else if (p.classId === "mage") {
    const meteor = hasTalent("meteor");
    const frost = hasTalent("frostField");
    const radius = meteor ? 154 : (frost ? 118 : 92);
    const damage = Math.round(stats.attack * (meteor ? 3.15 : frost ? 2.3 : 2.0) * boost);
    damageEnemiesInCircle(p.x + p.dirX * 42, p.y + p.dirY * 42, radius, damage, meteor ? 118 : 76, frost ? 0.9 : 0.35);
    spawnFx(p.x + p.dirX * 42, p.y + p.dirY * 42, FX_PATHS.burst_mage, meteor ? 0.62 : 0.42, meteor ? 230 : 150);
  } else {
    const arrowRain = hasTalent("arrowRain");
    const ultimate = hasTalent("ultimate");
    p.invulnUntil = now + (hasTalent("shadowCloak") ? 0.62 : 0.38);
    moveEntityWithCollision(p, p.dirX * (ultimate ? 150 : 120), p.dirY * (ultimate ? 150 : 120));
    const targetX = p.x + p.dirX * (arrowRain || ultimate ? 92 : 16);
    const targetY = p.y + p.dirY * (arrowRain || ultimate ? 92 : 16);
    const radius = ultimate ? 142 : (arrowRain ? 118 : 64);
    const damage = Math.round(stats.attack * (ultimate ? 2.85 : arrowRain ? 2.35 : 1.85) * boost);
    damageEnemiesInCircle(targetX, targetY, radius, damage, ultimate ? 112 : 84, 0.45);
    spawnFx(targetX, targetY, FX_PATHS.slash_hunter, ultimate ? 0.5 : 0.34, ultimate ? 190 : 120);
  }
  updateHud();
}


function awardFactionQuestReward(npc) {
  if (!npc || state.quest.rewarded.has(npc.id) || !state.player) return;
  state.quest.rewarded.add(npc.id);
  const p = state.player;
  const gold = 55 + state.world.levelNumber * 10;
  const xp = 110 + state.world.levelNumber * 35;
  p.gold += gold;
  gainXp(xp);
  const reward = createEquipmentDrop({ elite: true, boss: false }, Math.random() < 0.24 ? "epic" : "rare");
  reward.name = `${reward.name} - ${npc.name}`;
  addItemToInventory(reward);
  playSfx("questComplete", 0.45);
  const region = getRegionDefinition(npc.regionId);
  addJournalEntry(`Quête terminée: ${region?.questOptional || "zone stabilisée"}. Récompense reçue.`, npc.regionId);
  addNotification(`Quête de ${npc.name}: +${gold} or, +${xp} XP, objet rare.`, 3.4, "#facc15");
  renderQuestJournal();
}

function onEnemyDefeated(enemy) {
  playSfx(enemy.boss || enemy.elite ? "enemyDeath" : "enemyDead", enemy.boss ? 0.42 : 0.26);
  if (!enemy.boss && !enemy.elite && !enemy.challengeNpcId) scheduleEnemyRespawn(state.world);
  const xpGain = enemy.boss ? 420 + state.world.levelNumber * 80 : (enemy.elite ? 150 : 42);
  const goldGain = enemy.boss ? 90 + state.world.levelNumber * 14 : (enemy.elite ? 32 : 6 + Math.floor(Math.random() * 6));
  const orbCount = enemy.boss ? 12 : (enemy.elite ? 5 : 2 + Math.floor(Math.random() * 3));
  for (let i = 0; i < orbCount; i += 1) {
    const angle = (Math.PI * 2 * i) / orbCount;
    state.world.loot.push({ id: uid("loot"), x: enemy.x + Math.cos(angle) * (16 + Math.random() * 18), y: enemy.y + Math.sin(angle) * (16 + Math.random() * 18), kind: "xp", amount: Math.ceil(xpGain / orbCount), ttl: 30 });
  }
  state.world.loot.push({ id: uid("loot"), x: enemy.x + 10, y: enemy.y - 8, kind: "gold", amount: goldGain, ttl: 30 });
  const dropRoll = Math.random();
  if (enemy.boss) {
    state.world.loot.push({ id: uid("loot"), x: enemy.x - 18, y: enemy.y + 8, kind: "equipment", item: createEquipmentDrop(enemy, Math.random() < 0.18 ? "epic" : "rare"), ttl: 45 });
    addNotification(`${enemy.bossName || "Boss"} vaincu: gros gain d XP et objet rare!`, 3.2, "#facc15");
  } else if (enemy.elite || dropRoll < 0.2) {
    state.world.loot.push({ id: uid("loot"), x: enemy.x - 14, y: enemy.y + 8, kind: "equipment", item: createEquipmentDrop(enemy), ttl: 35 });
  } else if (dropRoll < 0.32) {
    state.world.loot.push({ id: uid("loot"), x: enemy.x - 14, y: enemy.y + 8, kind: Math.random() < 0.55 ? "healthPotion" : "manaPotion", amount: 1, ttl: 30 });
  }
  if (enemy.challengeNpcId) {
    state.quest.seals.add(enemy.challengeNpcId);
    const challenge = state.quest.challenges[enemy.challengeNpcId];
    if (challenge) { challenge.active = false; challenge.completed = true; }
    const npc = state.world.npcs.find((entry) => entry.id === enemy.challengeNpcId);
    const regionId = npc?.regionId || challenge?.regionId;
    if (regionId) getRegionProgress(regionId).optional = true;
    if (npc) awardFactionQuestReward(npc);
    addNotification("Zone stabilisée. Objectif secondaire rempli.", 2.8, "#67f0c8");
    updateGuideText();
    renderQuestJournal();
  }
  updateHud();
}

function maybeLevelUp() {
  const p = state.player;
  let leveled = false;
  let unlockedSkill1 = false;
  while (p.xp >= p.xpToNext) {
    p.xp -= p.xpToNext;
    p.level += 1;
    p.xpToNext = Math.round(65 + p.level * 32 + Math.pow(p.level, 1.22) * 12);
    p.attack += p.classId === "mage" ? 2.2 : 2;
    p.maxHp += p.classId === "warrior" ? 14 : p.classId === "hunter" ? 11 : 9;
    p.maxStamina += p.classId === "mage" ? 1 : 3;
    p.maxMana += p.classId === "mage" ? 10 : 5;
    if (p.level % 2 === 0) p.defense += 1;
    p.talentPoints = (p.talentPoints || 0) + 1;
    if (p.level >= 3 && !p.unlockedSkills?.skill1) {
      p.unlockedSkills = { ...(p.unlockedSkills || {}), skill1: true };
      unlockedSkill1 = true;
    }
    const stats = getEffectiveStats();
    p.hp = stats.maxHp;
    p.stamina = stats.maxStamina;
    p.mana = stats.maxMana;
    leveled = true;
  }
  if (leveled) {
    playSfx("levelUp", 0.55);
    showLevelUpAnimation(p.level);
    addNotification(`Niveau ${p.level} atteint! ${p.talentPoints} point(s) de talent à dépenser dans le grimoire.`, 3.8, "#ffc857");
    if (unlockedSkill1) addNotification("Compétence F débloquée! Glisse-la depuis le grimoire vers la barre rapide.", 3.4, "#c084fc");
  }
  renderInventory();
  renderGrimoire();
}


function damagePlayer(rawDamage, now) {
  const p = state.player;
  if (!p || now < p.invulnUntil) return;
  const stats = getEffectiveStats();
  const reduced = Math.max(1, Math.round(rawDamage - stats.defense * 0.35));
  p.hp -= reduced;
  p.invulnUntil = now + 0.6;
  playSfx("hitPlayer", 0.38);
  updateHud();

  if (p.hp <= 0) {
    p.hp = stats.maxHp;
    p.stamina = stats.maxStamina;
    p.mana = stats.maxMana;
    p.x = state.world.spawn.x;
    p.y = state.world.spawn.y;
    p.gold = Math.max(0, p.gold - 25);
    addNotification("Défaite temporaire. Repli au camp.", 3.2, "#ff8c8c");
  }
}


function updateProjectiles(dt, now) {
  const arr = state.world.projectiles;
  for (const proj of arr) {
    proj.ttl -= dt;
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;

    if (proj.x < 0 || proj.y < 0 || proj.x > state.world.width || proj.y > state.world.height) {
      proj.ttl = -1;
      continue;
    }

    const obstacleHit = state.world.obstacles.some((o) => circleRectIntersect(proj.x, proj.y, proj.r, o));
    if (obstacleHit) {
      proj.ttl = -1;
      continue;
    }

    if (proj.from === "player") {
      for (const enemy of state.world.enemies) {
        if (enemy.hp <= 0) continue;
        const d = Math.hypot(proj.x - enemy.x, proj.y - enemy.y);
        if (d <= proj.r + enemy.r) {
          applyDamageToEnemy(enemy, proj.dmg, now);
          if (proj.splash) damageEnemiesInCircle(proj.x, proj.y, proj.splash, Math.round(proj.dmg * 0.7), 34);
          if (proj.chain) damageEnemiesInCircle(proj.x, proj.y, 92 + proj.chain * 18, Math.round(proj.dmg * 0.42), 20, 0.25);
          proj.ttl = -1;
          break;
        }
      }
    } else if (proj.from === "enemy") {
      const p = state.player;
      const d = Math.hypot(proj.x - p.x, proj.y - p.y);
      if (d <= proj.r + p.r) {
        damagePlayer(proj.dmg, now);
        proj.ttl = -1;
      }
    }
  }
  state.world.projectiles = arr.filter((p) => p.ttl > 0);
}

function updateEnemies(dt, now) {
  const p = state.player;
  for (const enemy of state.world.enemies) {
    if (enemy.hp <= 0) continue;
    if (now < enemy.immuneUntil) continue;

    const dx = p.x - enemy.x;
    const dy = p.y - enemy.y;
    const dist = Math.hypot(dx, dy);
    const playerInSafeZone = pointInEnemySafeZone(state.world, p.x, p.y, p.r || 14);
    if (pointInEnemySafeZone(state.world, enemy.x, enemy.y, enemy.r || 12)) pushEnemyOutOfSafeZones(enemy, state.world);
    let vx = 0;
    let vy = 0;

    const homeDist = Math.hypot(enemy.x - (enemy.homeX || enemy.x), enemy.y - (enemy.homeY || enemy.y));
    if (homeDist > (enemy.leash || 620) || playerInSafeZone) {
      vx = ((enemy.homeX || enemy.x) - enemy.x) / (homeDist || 1);
      vy = ((enemy.homeY || enemy.y) - enemy.y) / (homeDist || 1);
    } else if (dist < enemy.vision) {
      vx = dx / (dist || 1);
      vy = dy / (dist || 1);
    } else {
      enemy.wanderT -= dt;
      if (enemy.wanderT <= 0) {
        const angle = Math.random() * Math.PI * 2;
        enemy.vx = Math.cos(angle);
        enemy.vy = Math.sin(angle);
        enemy.wanderT = 0.8 + Math.random() * 1.7;
      }
      vx = enemy.vx || 0;
      vy = enemy.vy || 0;
    }

    const prevX = enemy.x;
    const prevY = enemy.y;
    moveEntityWithCollision(enemy, vx * enemy.speed * dt, vy * enemy.speed * dt);
    pushEnemyOutOfSafeZones(enemy, state.world);

    enemy.moveVX = (enemy.x - prevX) / Math.max(dt, 0.0001);
    enemy.moveVY = (enemy.y - prevY) / Math.max(dt, 0.0001);

    if (enemy.boss && dist < enemy.vision && now - (enemy.lastSpecial || 0) > 3.2) {
      enemy.lastSpecial = now;
      const shots = 8;
      for (let i = 0; i < shots; i += 1) {
        const angle = (Math.PI * 2 * i) / shots + (now % 1) * 0.7;
        spawnProjectile({ from: "enemy", kind: "boss_orb", x: enemy.x, y: enemy.y, vx: Math.cos(angle) * 250, vy: Math.sin(angle) * 250, dmg: Math.round(enemy.atk * 0.72), ttl: 1.65, r: 9, color: "#facc15" });
      }
      spawnFx(enemy.x, enemy.y, FX_PATHS.burst_mage, 0.32, enemy.r * 5);
    }

    if (dist < enemy.vision) {
      enemy.facing = vecToDirection(dx, dy, enemy.facing, 0.05);
    } else {
      enemy.facing = vecToDirection(enemy.moveVX, enemy.moveVY, enemy.facing, 2.0);
    }

    const spacing = p.r + enemy.r + 3;
    if (dist < spacing) {
      const nx = dx / (dist || 1);
      const ny = dy / (dist || 1);
      enemy.x = p.x - nx * spacing;
      enemy.y = p.y - ny * spacing;
    }

    if (!playerInSafeZone && dist <= enemy.range + p.r && now - enemy.lastAttack > 0.95) {
      enemy.lastAttack = now;
      if (enemy.ranged && dist > enemy.range * 0.6) {
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        spawnProjectile({
          from: "enemy",
          kind: "enemy_orb",
          x: enemy.x,
          y: enemy.y,
          vx: nx * 320,
          vy: ny * 320,
          dmg: enemy.atk,
          ttl: 1.4,
          r: 8,
          color: "#f97316"
        });
      } else {
        damagePlayer(enemy.atk, now);
      }
    }
  }

  state.world.enemies = state.world.enemies.filter((e) => e.hp > 0);
  updateEnemyRespawns(now);
}

function updateWalkers(dt) {
  for (const walker of state.world.walkers) {
    walker.wanderT -= dt;
    const homeDx = (walker.homeX || walker.x) - walker.x;
    const homeDy = (walker.homeY || walker.y) - walker.y;
    const homeDist = Math.hypot(homeDx, homeDy);
    if (walker.wanderT <= 0 || homeDist > (walker.leash || 260)) {
      walker.dir = homeDist > (walker.leash || 260)
        ? Math.atan2(homeDy, homeDx) + (Math.random() - 0.5) * 0.55
        : Math.random() * Math.PI * 2;
      walker.wanderT = 0.8 + Math.random() * 2;
    }

    const dx = Math.cos(walker.dir) * walker.speed * dt;
    const dy = Math.sin(walker.dir) * walker.speed * dt;
    const prevX = walker.x;
    const prevY = walker.y;
    moveEntityWithCollision(walker, dx, dy);
    if (Math.hypot(walker.x - (walker.homeX || walker.x), walker.y - (walker.homeY || walker.y)) > (walker.leash || 260) + 36) {
      walker.x = prevX;
      walker.y = prevY;
      walker.dir = Math.atan2((walker.homeY || walker.y) - walker.y, (walker.homeX || walker.x) - walker.x);
      walker.wanderT = 0.4;
    }

    walker.moveVX = (walker.x - prevX) / Math.max(dt, 0.0001);
    walker.moveVY = (walker.y - prevY) / Math.max(dt, 0.0001);
    walker.facing = vecToDirection(walker.moveVX, walker.moveVY, walker.facing || "down", 1.5);
  }
}

function updateFx(dt) {
  for (const fx of state.world.fx) {
    fx.ttl -= dt;
  }
  state.world.fx = state.world.fx.filter((fx) => fx.ttl > 0);
}

function updateLoot(dt) {
  const p = state.player;
  for (const loot of state.world.loot) {
    loot.ttl -= dt;
    if (p) {
      const d = Math.hypot(loot.x - p.x, loot.y - p.y);
      if (d < 170) {
        const pull = (loot.kind === "xp" ? 520 : 360) * dt;
        loot.x += ((p.x - loot.x) / (d || 1)) * pull;
        loot.y += ((p.y - loot.y) / (d || 1)) * pull;
      }
    }
  }
  state.world.loot = state.world.loot.filter((loot) => loot.ttl > 0);
}

function collectNearbyLoot() {
  const p = state.player;
  for (const loot of state.world.loot) {
    const d = Math.hypot(loot.x - p.x, loot.y - p.y);
    if (d >= p.r + 34) continue;
    if (loot.kind === "gold") {
      p.gold += loot.amount;
      playSfx("goldPickup", 0.22);
    } else if (loot.kind === "xp") {
      gainXp(loot.amount);
    } else if (loot.kind === "healthPotion") {
      p.potions += loot.amount || 1;
      playSfx("itemPickup", 0.24);
    } else if (loot.kind === "manaPotion") {
      p.manaPotions += loot.amount || 1;
      playSfx("itemPickup", 0.24);
    }
    else if (loot.kind === "equipment") {
      if (!addItemToInventory(loot.item)) continue;
      playSfx(loot.item?.rarity === "rare" || loot.item?.rarity === "epic" || loot.item?.rarity === "legendary" ? "rareItem" : "itemPickup", 0.34);
    }
    loot.ttl = -1;
  }
  state.world.loot = state.world.loot.filter((loot) => loot.ttl > 0);
  updateHud();
}
function updateGateState() {
  const config = getSceneRegionConfig();
  const ready = config ? allRequiredFactionsHeard() : (state.quest.talked.size >= state.world.npcs.length && state.quest.seals.size >= state.world.npcs.length);
  state.quest.voteUnlocked = ready;
  if (state.world.gate) state.world.gate.open = ready;
}

function updateCamera() {
  const p = state.player;
  if (!p) return;
  const viewportW = window.innerWidth;
  const viewportH = window.innerHeight;
  const targetX = p.x - viewportW / 2;
  const targetY = p.y - viewportH / 2;
  state.camera.x += (targetX - state.camera.x) * 0.14;
  state.camera.y += (targetY - state.camera.y) * 0.14;
  state.camera.x = clamp(state.camera.x, 0, Math.max(0, state.world.width - viewportW));
  state.camera.y = clamp(state.camera.y, 0, Math.max(0, state.world.height - viewportH));
}

function resizeCanvasToViewport() {
  const dpr = Math.min(2,window.devicePixelRatio||1);
  const width = Math.max(320, Math.floor(window.innerWidth));
  const height = Math.max(240, Math.floor(window.innerHeight));
  DOM.canvas.width = Math.floor(width * dpr);
  DOM.canvas.height = Math.floor(height * dpr);
  DOM.canvas.style.width = `${width}px`;
  DOM.canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function tileColorForType(type, palette) {
  if (type === "floor") return palette.floor;
  if (type === "floorAlt") return palette.floorAlt;
  if (type === "path") return palette.path;
  if (type === "water") return palette.water;
  return palette.wall;
}


function drawTiles(camX, camY) {
  const world = state.world;
  const palette = world.palette;
  const viewW = window.innerWidth;
  const viewH = window.innerHeight;

  ctx.fillStyle = "#0a0f17";
  ctx.fillRect(0, 0, viewW, viewH);

  const startTx = clamp(Math.floor(camX / TILE_SIZE) - 1, 0, world.tilesW - 1);
  const endTx = clamp(Math.floor((camX + viewW) / TILE_SIZE) + 1, 0, world.tilesW - 1);
  const startTy = clamp(Math.floor(camY / TILE_SIZE) - 1, 0, world.tilesH - 1);
  const endTy = clamp(Math.floor((camY + viewH) / TILE_SIZE) + 1, 0, world.tilesH - 1);

  for (let ty = startTy; ty <= endTy; ty += 1) {
    for (let tx = startTx; tx <= endTx; tx += 1) {
      const tileIndex = ty * world.tilesW + tx;
      const type = world.tileData[tileIndex];
      const px = tx * TILE_SIZE - camX;
      const py = ty * TILE_SIZE - camY;
      const tilePath = world.tileOverrides?.[tileIndex] || getRegionTilePath(world, type, tx, ty);
      const tileImg = tilePath ? getImage(tilePath) : null;
      if (tileImg) {
        // Ground sheets have a dark one-pixel rim (two in the forest).
        // Leave props, structures and custom-sized textures intact.
        const lawn = tilePath.includes("/village/") && (type === "floor" || tilePath === VILLAGE_TILE_PATHS.dirtPathH);
        const inset = tileImg.naturalWidth === 64 && tileImg.naturalHeight === 64 &&
          tilePath.includes("region_assets/tiles/") ? (lawn ? 5 : tilePath.includes("/forest/") ? 2 : 1) : 0;
        ctx.drawImage(tileImg, inset, inset, tileImg.naturalWidth - 2 * inset, tileImg.naturalHeight - 2 * inset,
          px, py, TILE_SIZE + 1, TILE_SIZE + 1);
      } else {
        ctx.fillStyle = tileColorForType(type, palette);
        ctx.fillRect(px, py, TILE_SIZE + 1, TILE_SIZE + 1);
      }

      const seed = (tx * 928371 + ty * 364479 + world.levelNumber * 9176) % 17;
      if (!tileImg && type === "path") {
        ctx.fillStyle = seed % 3 === 0 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.045)";
        ctx.fillRect(px + (seed % 5) * 5, py + ((seed * 3) % 5) * 5, 10, 5);
      } else if (type === "floorAlt") {
        ctx.fillStyle = seed % 4 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.025)";
        ctx.fillRect(px + 5, py + 5, TILE_SIZE - 10, TILE_SIZE - 10);
      }

      if (type === "wall") {
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE, TILE_SIZE);
      } else if (!tileImg && (tx + ty) % 2 === 0) {
        ctx.strokeStyle = "rgba(255,255,255,0.018)";
        ctx.strokeRect(px + 0.5, py + 0.5, TILE_SIZE, TILE_SIZE);
      }
    }
  }
}



function drawDecor(camX, camY) {
  const p = state.player;
  for (const deco of state.world.deco) {
    const x = deco.x - deco.w / 2 - camX;
    const y = deco.y - deco.h / 2 - camY;
    if (x > window.innerWidth + 64 || y > window.innerHeight + 64 || x + deco.w < -64 || y + deco.h < -64) continue;

    const coversPlayer = p && deco.occludesPlayer && rectsOverlap(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2, deco.x - deco.w / 2, deco.y - deco.h / 2, deco.w, deco.h);
    if (coversPlayer) ctx.globalAlpha = 0.34;

    if (deco.kind === "structure") {
      ctx.fillStyle = deco.color || "#475569";
      ctx.fillRect(x, y, deco.w, deco.h);
      ctx.fillStyle = deco.roofColor || "#1f2937";
      ctx.fillRect(x - 8, y - 16, deco.w + 16, 26);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(x + 26, y + 44, 38, 30);
      ctx.fillRect(x + deco.w - 64, y + 44, 38, 30);
      ctx.fillStyle = "rgba(0,0,0,0.34)";
      ctx.fillRect(x + deco.w / 2 - 34, y + deco.h - 38, 68, 38);
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, deco.w, deco.h);
      ctx.font = "12px Segoe UI";
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.fillText(deco.label || "Zone", x + 14, y + 22);
    } else {
      drawDecorProp(deco, x, y);
    }
    if (coversPlayer) ctx.globalAlpha = 1;
  }
}


function drawOutlinedText(text, x, y, color = "#facc15", align = "center", font = "13px Georgia") {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(0,0,0,0.92)";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawEntityLabel(entity, camX, camY, text, color = "#d9eef8") {
  const x = entity.x - camX;
  const y = entity.y - camY;
  ctx.font = "12px Segoe UI";
  const width = ctx.measureText(text).width + 10;
  ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
  ctx.fillRect(x - width / 2, y - (entity.r + 28), width, 18);
  ctx.fillStyle = color;
  ctx.fillText(text, x - width / 2 + 5, y - (entity.r + 15));
}


function drawPortals(camX, camY) {
  if (!state.world.portals) return;
  const pulse = 1 + Math.sin(performance.now() * 0.004) * 0.06;
  for (const portal of state.world.portals) {
    const x = portal.x - camX;
    const y = portal.y - camY;
    const near = Math.hypot(state.player.x - portal.x, state.player.y - portal.y) < 88;
    const portalImagePath = REGION_PORTAL_IMAGE_PATHS[portal.target] || REGION_PORTAL_IMAGE_PATHS[portal.region] || null;
    const portalImg = portalImagePath ? getImage(portalImagePath) : null;

    if (portalImg) {
      const size = near ? 126 : 112;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = near ? "rgba(250,204,21,0.24)" : "rgba(0,0,0,0.34)";
      ctx.beginPath();
      ctx.ellipse(0, 30, size * 0.38, size * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(portalImg, -size / 2, -size * 0.74, size, size);
      ctx.restore();
      if (portal.alwaysLabel) drawOutlinedText(portal.label, x, y + (portal.labelYOffset || -72), portal.color || "#facc15", "center", "14px Georgia");
      if (near) drawEntityLabel({ x: portal.x, y: portal.y, r: 42 }, camX, camY, `[E] ${portal.target === "village" ? "Sortir" : portal.label}`, portal.color || "#facc15");
      continue;
    }

    if (portal.style === "door") {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = near ? "rgba(250,204,21,0.24)" : "rgba(0,0,0,0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 10, near ? 46 : 34, near ? 15 : 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = portal.color || "#facc15";
      ctx.lineWidth = near ? 3 : 2;
      ctx.strokeRect(-22, -24, 44, 54);
      ctx.restore();
      if (portal.alwaysLabel) drawOutlinedText(portal.label, x, y + (portal.labelYOffset || -52), portal.color || "#facc15", "center", "14px Georgia");
      if (near) drawEntityLabel({ x: portal.x, y: portal.y, r: 24 }, camX, camY, `[E] ${portal.target === "village" ? "Sortir" : "Entrer"}`, portal.color);
      continue;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "rgba(0,0,0,0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 14, 42, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = portal.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-26, 22);
    ctx.lineTo(0, -30);
    ctx.lineTo(26, 22);
    ctx.stroke();
    ctx.fillStyle = portal.color;
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.lineTo(9, -18);
    ctx.lineTo(-9, -18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (near) {
      drawEntityLabel({ x: portal.x, y: portal.y, r: 24 }, camX, camY, `[E] ${portal.label}`, portal.color);
    }
  }
}

function drawGate(camX, camY) {
  const gate = state.world.gate;
  if (!gate) return;
  const x = gate.x - gate.w / 2 - camX;
  const y = gate.y - gate.h / 2 - camY;

  const img = getImage(PROP_IMAGE_PATHS.gate);
  if (img) {
    ctx.globalAlpha = gate.open ? 0.9 : 0.72;
    ctx.drawImage(img, x, y, gate.w, gate.h);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = gate.open ? "#22c55e" : "#a855f7";
    ctx.fillRect(x, y, gate.w, gate.h);
  }

  ctx.strokeStyle = gate.open ? "#67f0c8" : "#ff6b6b";
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 4, y - 4, gate.w + 8, gate.h + 8);

  if (Math.hypot(state.player.x - gate.x, state.player.y - gate.y) < 90) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(x - 30, y - 36, 200, 28);
    ctx.fillStyle = "#e5f5ff";
    ctx.font = "14px Segoe UI";
    ctx.fillText(gate.open ? "[E] Voter et quitter" : "Porte verrouillée", x - 24, y - 17);
  }
}

function drawNpcSpriteEntity(entity, camX, camY, fallbackColor = "#ffd166") {
  const x = entity.x - camX;
  const y = entity.y - camY;
  if (entity.idleSheetPath && getImage(entity.idleSheetPath)) {
    return drawFromSpritesheet(entity.idleSheetPath, "idle", "down", x, y, Math.max(64, (entity.r || 20) * (entity.spriteScale || 4.7)), 4.6, {
      cols: 6,
      rows: 1,
      frameCount: 6,
      rowMap: { down: 0 },
      yAnchor: 0.88,
      normalizeFrame: true,
      targetHeight: Math.max(58, (entity.r || 20) * 3.25),
      frameOffset: entity.animOffset || 0
    });
  }
  const img = entity.spritePath ? getImage(entity.spritePath) : null;
  if (!img) return false;
  const height = Math.max(56, (entity.r || 20) * (entity.spriteScale || 4.25));
  const width = height * (img.width / Math.max(1, img.height));
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, x - width / 2, y - height * 0.86, width, height);
  ctx.restore();
  return true;
}

function drawNpcs(camX, camY) {
  if (state.world.master) {
    const master = state.world.master;
    const x = master.x - camX;
    const y = master.y - camY;
    const masterDrawn = drawNpcSpriteEntity(master, camX, camY, "#c084fc");
    if (!masterDrawn) {
      ctx.fillStyle = state.quest.voteUnlocked ? "#facc15" : "#c084fc";
      ctx.beginPath();
      ctx.arc(x, y, master.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#3b2f16";
      ctx.fillRect(x - 8, y - 20, 16, 20);
    }
    ctx.strokeStyle = "rgba(250, 204, 21, 0.78)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, master.r + 7 + Math.sin(performance.now() * 0.004) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    if (Math.hypot(state.player.x - master.x, state.player.y - master.y) < 90) drawEntityLabel(master, camX, camY, `${master.name} [E]`, "#facc15");
  }

  for (const npc of state.world.npcs) {
    const x = npc.x - camX;
    const y = npc.y - camY;

    const npcDrawn = drawNpcSpriteEntity(npc, camX, camY, "#ffd166");
    if (!npcDrawn) {
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(x, y, npc.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#213547";
      ctx.fillRect(x - 6, y - 18, 12, 18);
    }

    const highlight = !state.quest.talked.has(npc.id);
    if (highlight) {
      ctx.strokeStyle = "rgba(255, 232, 124, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, npc.r + 6 + Math.sin(performance.now() * 0.005) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    const near = Math.hypot(state.player.x - npc.x, state.player.y - npc.y) < 88;
    if (near) drawEntityLabel(npc, camX, camY, `${npc.name} [E]`, "#ffe08a");
  }

  for (const walker of state.world.walkers) {
    const x = walker.x - camX;
    const y = walker.y - camY;
    if(x < -130 || y < -130 || x > innerWidth+130 || y > innerHeight+130) continue;

    let drawn = false;
    if (walker.spritePath) {
      drawn = drawFromSpritesheet(
        walker.spritePath,
        "walk",
        walker.facing || "down",
        x,
        y,
        walker.r * 4.7,
        6.6,
        {
          cols: 6,
          rows: 8,
          frameCount: 6,
          rowMap: EIGHT_DIRECTION_ROW_MAP,
          yAnchor: 0.9,
          normalizeFrame: true,
          targetHeight: walker.r * 3.85,
          frameOffset: walker.animOffset || 0
        }
      );
    }

    if (!drawn) {
      ctx.fillStyle = "#8f98a8";
      ctx.beginPath();
      ctx.arc(x, y, walker.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4b5563";
      ctx.fillRect(x - 5, y - 14, 10, 14);
    }
  }

  for (const merchant of state.world.merchants) {
    const x = merchant.x - camX;
    const y = merchant.y - camY;
    const merchantDrawn = drawNpcSpriteEntity(merchant, camX, camY, "#22d3ee");
    if (!merchantDrawn) {
      ctx.fillStyle = "#22d3ee";
      ctx.beginPath();
      ctx.arc(x, y, merchant.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (Math.hypot(state.player.x - merchant.x, state.player.y - merchant.y) < (merchant.interactionRange || 88)) {
      drawEntityLabel(merchant, camX, camY, `${merchant.name} [E]`, "#93ecff");
    }
  }
}

function vecToDirection(dx, dy, previous = "down", deadZone = 0.08) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax < deadZone && ay < deadZone) return previous || "down";
  if (ax > deadZone && ay > deadZone) return `${dy >= 0 ? "down" : "up"}${dx >= 0 ? "Right" : "Left"}`;
  if (ax > ay) return dx >= 0 ? "right" : "left";
  return dy >= 0 ? "down" : "up";
}

function getCardinalDirection(dir) {
  if (dir === "downLeft" || dir === "downRight") return "down";
  if (dir === "upLeft" || dir === "upRight") return "up";
  return dir || "down";
}

function getDiagonalSpriteTransform(dir, classId = null) {
  const angle = 0.13;
  const xNudge = 2;
  if (dir === "downRight") return { baseDir: "down", rotation: angle, offsetX: xNudge };
  if (dir === "downLeft") return { baseDir: "down", rotation: -angle, offsetX: -xNudge };
  if (classId === "mage" && dir === "upRight") return { baseDir: "up", rotation: angle, offsetX: xNudge };
  if (classId === "mage" && dir === "upLeft") return { baseDir: "up", rotation: -angle, offsetX: -xNudge };
  if (dir === "upRight") return { baseDir: "up", rotation: -angle, offsetX: xNudge };
  if (dir === "upLeft") return { baseDir: "up", rotation: angle, offsetX: -xNudge };
  return { baseDir: dir || "down", rotation: 0, offsetX: 0 };
}

function drawFromSpritesheet(path, action, dir, x, y, size, speed = 10, options = {}) {
  const img = getImage(path);
  if (!img) return false;

  const cols = options.cols || SHEET_LAYOUT.cols;
  const rows = options.rows || SHEET_LAYOUT.rows;
  if (!cols || !rows) return false;

  const xCuts = [];
  const yCuts = [];
  for (let i = 0; i <= cols; i += 1) xCuts.push(Math.round((i * img.width) / cols));
  for (let i = 0; i <= rows; i += 1) yCuts.push(Math.round((i * img.height) / rows));

  const rowMap = options.rowMap || { down: 0, left: 1, right: 2, up: 3 };
  const row = typeof options.rowOverride === "number"
    ? clamp(options.rowOverride, 0, rows - 1)
    : clamp(rowMap[dir] ?? rowMap.down ?? 0, 0, rows - 1);

  const frameOffset = options.frameOffset || 0;
  const seq = Array.isArray(options.frameSequence) && options.frameSequence.length
    ? options.frameSequence.filter((i) => Number.isFinite(i) && i >= 0 && i < cols)
    : null;

  let frame;
  const animationStart = Number.isFinite(options.animationStart) ? options.animationStart : null;
  const animationDuration = Number.isFinite(options.animationDuration) ? Math.max(0.01, options.animationDuration) : null;
  if (seq && seq.length) {
    if (animationStart !== null && animationDuration !== null) {
      const progress = clamp(((performance.now() / 1000) - animationStart) / animationDuration, 0, 0.999);
      frame = seq[Math.min(seq.length - 1, Math.floor(progress * seq.length))];
    } else {
      const clock=Number.isFinite(options.phase)?options.phase:performance.now()/1000*speed;
  const idx=(Math.floor(clock+frameOffset)%seq.length+seq.length)%seq.length;
      frame = seq[idx];
    }
  } else {
    const frameCount = clamp(options.frameCount || cols, 1, cols);
    if (animationStart !== null && animationDuration !== null) {
      const progress = clamp(((performance.now() / 1000) - animationStart) / animationDuration, 0, 0.999);
      frame = Math.min(frameCount - 1, Math.floor(progress * frameCount));
    } else {
      frame = (Math.floor((performance.now() / 1000) * speed + frameOffset) % frameCount + frameCount) % frameCount;
    }
  }

  const sx = xCuts[frame];
  const sy = yCuts[row];
  const sw = xCuts[frame + 1] - xCuts[frame];
  const sh = yCuts[row + 1] - yCuts[row];
  if (sw <= 0 || sh <= 0) return false;

  const yAnchor = typeof options.yAnchor === "number" ? options.yAnchor : 0.82;
  const drawW = typeof options.drawWidth === "number" ? options.drawWidth : size;
  const drawH = typeof options.drawHeight === "number"
    ? options.drawHeight
    : size * (sh / Math.max(1, sw));
  const rotation = options.rotation || 0;
  const offsetX = options.offsetX || 0;
  const offsetY = options.offsetY || 0;

  if (options.normalizeFrame) {
    // All 720 validated combat poses share a 256 px cell and a foot line.
    // Hold the origin still when the weapon, arrow or spell moves away from the body.
    if (path.includes("/directional_combat_v3/") && sw===256 && sh===256) {
      const cellHeight = (options.targetHeight || drawH) * 256/158;
      return drawNormalizedSpriteFrame(img,{sx,sy,sw,sh},x,y,cellHeight, (233-158*(1-yAnchor))/256,
        {rotation, flipX:options.flipX,offsetX,offsetY});
    }
    const bounds = getSpriteAlphaBounds(img, ...sourceWindow(path,row,frame,sx,sy,sw,sh), `${path}:${row}:${frame}:${sw}:${sh}`);
    return drawNormalizedSpriteFrame(img, bounds, x, y, options.targetHeight || drawH, yAnchor, {
      targetWidth: options.targetWidth,
      rotation,
      flipX: options.flipX,
      offsetX,
      offsetY
    });
  }

  ctx.save();
  ctx.translate(x + offsetX, y + offsetY);
  if (rotation) ctx.rotate(rotation);
  if (options.flipX) ctx.scale(-1, 1);
  ctx.drawImage(img, sx, sy, sw, sh, -drawW / 2, -drawH * yAnchor, drawW, drawH);
  ctx.restore();
  return true;
}


function drawFrameSequence(pathFactory, dir, x, y, targetHeight, speed = 9, options = {}) {
  const seq = Array.isArray(options.frameSequence) && options.frameSequence.length ? options.frameSequence : EIGHT_DIRECTION_FRAME_SEQUENCE;
  const frameOffset = options.frameOffset || 0;
  const clock=Number.isFinite(options.phase)?options.phase:performance.now()/1000*speed;
  const idx=(Math.floor(clock+frameOffset)%seq.length+seq.length)%seq.length;
  const frameNo = (seq[idx] || 0) + 1;
  let path=pathFactory(frameNo);
  let img=getImage(path);
  if(options.phase!==undefined || path.includes("/sprite_frames/bosses/")){
    // Anticipate the next poses and keep a stable frame while they arrive.
    for(const n of seq)getImage(pathFactory(n+1));
    if(!img){path=pathFactory(1);img=getImage(path);}
  }
  if (!img) return false;
  const yAnchor = typeof options.yAnchor === "number" ? options.yAnchor : 0.88;
  if (options.normalizeFrame) {
    const bounds = getSpriteAlphaBounds(img, ...sourceWindow(path,0,0,...frameWindow(path,img.width,img.height)), `${path}:full`);
    return drawNormalizedSpriteFrame(img, bounds, x, y, targetHeight, yAnchor, {
      targetWidth: options.targetWidth,
      flipX: options.flipX,
      offsetX: options.offsetX || 0,
      offsetY: options.offsetY || 0
    });
  }
  const drawH = targetHeight;
  const drawW = drawH * (img.width / Math.max(1, img.height));
  const offsetX = options.offsetX || 0;
  const offsetY = options.offsetY || 0;
  ctx.save();
  ctx.translate(x + offsetX, y + offsetY);
  if (options.flipX) ctx.scale(-1, 1);
  ctx.drawImage(img, -drawW / 2, -drawH * yAnchor, drawW, drawH);
  ctx.restore();
  return true;
}


function drawDecorProp(deco, x, y) {
  const w = deco.w;
  const h = deco.h;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  const asset = deco.imagePath ? getImage(deco.imagePath) : null;
  if (asset) {
    const scale = deco.kind === "windTurbine" ? 1.7 : deco.kind === "mineCart" ? 1.45 : 1.15;
    ctx.drawImage(asset, -w * scale / 2, -h * scale / 2, w * scale, h * scale);
    ctx.restore();
    return;
  }
  const regionPath = REGION_PROP_IMAGE_PATHS[deco.kind];
  const regionAsset = regionPath ? getImage(regionPath) : null;
  if (regionAsset) {
    const boxW = w * (deco.drawScale || 1);
    const boxH = h * (deco.drawScale || 1);
    const aspect = regionAsset.width / Math.max(1, regionAsset.height);
    let drawW = boxW;
    let drawH = drawW / Math.max(0.01, aspect);
    if (drawH > boxH) {
      drawH = boxH;
      drawW = drawH * aspect;
    }
    const yAnchor = typeof deco.yAnchor === "number" ? deco.yAnchor : 0.5;
    ctx.drawImage(regionAsset, -drawW / 2, -drawH * yAnchor, drawW, drawH);
    ctx.restore();
    return;
  }
  const generatedPath = GENERATED_PROP_IMAGE_PATHS[deco.kind];
  const generatedAsset = generatedPath ? getImage(generatedPath) : null;
  if (generatedAsset) {
    const scale = deco.kind === "tree" || deco.kind === "treeBroad" ? 1.55 : deco.kind === "houseSmall" ? 1.35 : deco.kind === "boat" ? 1.55 : deco.kind === "terminal" ? 1.28 : 1.18;
    let drawW = w * scale;
    let drawH = drawW * (generatedAsset.height / Math.max(1, generatedAsset.width));
    const minH = h * (deco.kind === "tree" || deco.kind === "treeBroad" ? 1.35 : 0.8);
    if (drawH < minH) {
      drawH = minH;
      drawW = drawH * (generatedAsset.width / Math.max(1, generatedAsset.height));
    }
    ctx.drawImage(generatedAsset, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
    return;
  }
  if (deco.kind === "tree") {
    const variant = deco.variant || 0;
    const leafA = ["#14532d", "#166534", "#365314", "#0f766e"][variant % 4];
    const leafB = ["#22c55e", "#4ade80", "#84cc16", "#14b8a6"][variant % 4];
    ctx.fillStyle = variant === 2 ? "#6b3f1d" : "#5b3a1f";
    ctx.fillRect(-4, 0, 8, h * 0.42);
    if (variant === 1) {
      ctx.fillStyle = leafA;
      ctx.beginPath(); ctx.moveTo(0, -h * 0.46); ctx.lineTo(-w * 0.34, h * 0.08); ctx.lineTo(w * 0.34, h * 0.08); ctx.closePath(); ctx.fill();
      ctx.fillStyle = leafB;
      ctx.beginPath(); ctx.moveTo(0, -h * 0.3); ctx.lineTo(-w * 0.26, h * 0.18); ctx.lineTo(w * 0.26, h * 0.18); ctx.closePath(); ctx.fill();
    } else if (variant === 2) {
      ctx.strokeStyle = "#6b3f1d"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, h * 0.3); ctx.lineTo(-w * 0.16, -h * 0.08); ctx.moveTo(0, h * 0.18); ctx.lineTo(w * 0.18, -h * 0.16); ctx.stroke();
      ctx.fillStyle = leafA; ctx.beginPath(); ctx.ellipse(-w * 0.1, -h * 0.18, w * 0.28, h * 0.22, -0.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = leafB; ctx.beginPath(); ctx.ellipse(w * 0.14, -h * 0.2, w * 0.26, h * 0.2, 0.4, 0, Math.PI * 2); ctx.fill();
    } else if (variant === 3) {
      ctx.fillStyle = leafA;
      ctx.beginPath(); ctx.ellipse(0, -h * 0.12, w * 0.18, h * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = leafB;
      ctx.beginPath(); ctx.ellipse(-w * 0.08, -h * 0.2, w * 0.12, h * 0.28, -0.3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = leafA;
      ctx.beginPath(); ctx.arc(0, -4, w * 0.34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = leafB;
      ctx.beginPath(); ctx.arc(-8, -8, w * 0.24, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(9, -10, w * 0.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (deco.kind === "ore") {
    ctx.fillStyle = "#334155";
    ctx.beginPath(); ctx.ellipse(0, 6, w * 0.36, h * 0.24, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#93c5fd";
    ctx.fillRect(-5, -2, 10, 8);
  } else if (deco.kind === "mineCart") {
    ctx.fillStyle = "#475569";
    ctx.fillRect(-w * 0.35, -h * 0.12, w * 0.7, h * 0.28);
    ctx.fillStyle = "#111827";
    ctx.beginPath(); ctx.arc(-w * 0.22, h * 0.18, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w * 0.22, h * 0.18, 4, 0, Math.PI * 2); ctx.fill();
  } else if (deco.kind === "stoneCircle") {
    ctx.strokeStyle = "#a8a29e"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, w * 0.3, 0, Math.PI * 2); ctx.stroke();
  } else if (deco.kind === "houseSmall") {
    ctx.fillStyle = "#8b5e34"; ctx.fillRect(-w * 0.32, -h * 0.12, w * 0.64, h * 0.42);
    ctx.fillStyle = "#7f1d1d"; ctx.beginPath(); ctx.moveTo(-w * 0.38, -h * 0.12); ctx.lineTo(0, -h * 0.38); ctx.lineTo(w * 0.38, -h * 0.12); ctx.closePath(); ctx.fill();
  } else if (deco.kind === "boat") {
    ctx.fillStyle = "#92400e";
    ctx.beginPath(); ctx.ellipse(0, 6, w * 0.42, h * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.moveTo(0, -h * 0.35); ctx.lineTo(0, 0); ctx.lineTo(w * 0.25, 0); ctx.closePath(); ctx.fill();
  } else if (deco.kind === "windTurbine") {
    ctx.strokeStyle = "#e5e7eb"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, h * 0.34); ctx.lineTo(0, -h * 0.22); ctx.stroke();
    ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 3; for (let i = 0; i < 3; i += 1) { const a = i * Math.PI * 2 / 3; ctx.beginPath(); ctx.moveTo(0, -h * 0.22); ctx.lineTo(Math.cos(a) * w * 0.28, -h * 0.22 + Math.sin(a) * h * 0.28); ctx.stroke(); }
  } else if (deco.kind === "terminal" || deco.kind === "antenna" || deco.kind === "solar") {
    ctx.fillStyle = deco.kind === "solar" ? "#1d4ed8" : "#0f172a"; ctx.fillRect(-w * 0.28, -h * 0.24, w * 0.56, h * 0.44);
    ctx.strokeStyle = "#67e8f9"; ctx.strokeRect(-w * 0.22, -h * 0.18, w * 0.44, h * 0.28);
  } else {
    ctx.fillStyle = "#8b5e34"; ctx.fillRect(-w * 0.3, -h * 0.25, w * 0.6, h * 0.5);
    ctx.strokeStyle = "#fbbf24"; ctx.strokeRect(-w * 0.3, -h * 0.25, w * 0.6, h * 0.5);
  }
  ctx.restore();
}

function drawProceduralEnemy(enemy, x, y) {
  const color = enemy.skinColor || enemy.type.color;
  const r = enemy.r;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  if (enemy.type.id === "drone") {
    ctx.fillRect(-r, -r * 0.55, r * 2, r * 1.1);
    ctx.fillStyle = "#e0f2fe"; ctx.fillRect(-r * 0.35, -r * 0.2, r * 0.7, r * 0.35);
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-r * 1.15, 0, r * 0.35, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(r * 1.15, 0, r * 0.35, 0, Math.PI * 2); ctx.stroke();
  } else if (enemy.type.id === "juggernaut") {
    ctx.fillRect(-r * 0.75, -r * 1.1, r * 1.5, r * 1.9);
    ctx.fillStyle = "#111827"; ctx.fillRect(-r * 0.38, -r * 0.74, r * 0.76, r * 0.34);
  } else if (enemy.type.id === "stalker") {
    ctx.beginPath(); ctx.moveTo(0, -r * 1.15); ctx.lineTo(r, r * 0.75); ctx.lineTo(-r, r * 0.75); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(0, -r * 0.25, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillRect(-r * 0.55, -r * 0.9, r * 1.1, r * 1.55);
    ctx.fillStyle = "#0f172a"; ctx.fillRect(-r * 0.32, -r * 0.55, r * 0.64, r * 0.28);
    ctx.strokeStyle = "#e5e7eb"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 0.65, -r * 0.2); ctx.lineTo(r * 1.25, r * 0.55); ctx.stroke();
  }
  ctx.restore();
}

function drawProceduralPlayer(p, cls, x, y, moving, action) {
  const t = performance.now() / 1000;
  const bob = moving ? Math.sin(t * (p.running ? 16 : 10)) * 2 : 0;
  const dx = p.dirX || 0;
  const dy = p.dirY || 1;
  const sideX = -dy;
  const sideY = dx;
  const equipment = p.equipment || {};
  const chestColor = equipment.chest?.iconColor || cls.color;
  const capeColor = equipment.cape?.iconColor;
  const gloveColor = equipment.gloves?.iconColor || "#e5e7eb";
  const necklaceColor = equipment.necklace?.iconColor;
  const weaponColor = equipment.weapon?.iconColor || "#f8fafc";
  const legsColor = equipment.legs?.iconColor || "#334155";

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 18, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
  if (capeColor) { ctx.fillStyle = capeColor + "77"; ctx.beginPath(); ctx.ellipse(-dx * 8, -dy * 8 + 8, 13, 20, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = legsColor;
  ctx.lineWidth = 4;
  ctx.strokeStyle = legsColor;
  const stride = moving ? Math.sin(t * 12) * 5 : 0;
  ctx.beginPath(); ctx.moveTo(-5, 7); ctx.lineTo(-5 + sideX * stride, 17 + sideY * stride); ctx.moveTo(5, 7); ctx.lineTo(5 - sideX * stride, 17 - sideY * stride); ctx.stroke();
  ctx.fillStyle = chestColor;
  ctx.beginPath(); ctx.moveTo(-5, -12); ctx.lineTo(5, -12); ctx.quadraticCurveTo(11, -12, 11, -6); ctx.lineTo(11, 7); ctx.quadraticCurveTo(11, 13, 5, 13); ctx.lineTo(-5, 13); ctx.quadraticCurveTo(-11, 13, -11, 7); ctx.lineTo(-11, -6); ctx.quadraticCurveTo(-11, -12, -5, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = p.heroColor;
  ctx.beginPath(); ctx.arc(0, -25, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0f172a"; ctx.fillRect(-7 + dx * 2, -28 + dy * 2, 14, 4);
  if (necklaceColor) { ctx.strokeStyle = necklaceColor; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -12, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  ctx.fillStyle = gloveColor; ctx.beginPath(); ctx.arc(sideX * 13 - dx * 2, sideY * 13 - dy * 2, 4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(-sideX * 13 - dx * 2, -sideY * 13 - dy * 2, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = weaponColor;
  ctx.lineWidth = 4;
  if (p.classId === "warrior") { ctx.beginPath(); ctx.moveTo(dx * 10 + sideX * 7, dy * 10 + sideY * 7); ctx.lineTo(dx * 28 + sideX * 7, dy * 28 + sideY * 7); ctx.stroke(); ctx.strokeStyle = "#94a3b8"; ctx.beginPath(); ctx.arc(-sideX * 14, -sideY * 14, 7, 0, Math.PI * 2); ctx.stroke(); }
  else if (p.classId === "mage") { ctx.beginPath(); ctx.moveTo(sideX * 10, sideY * 10); ctx.lineTo(dx * 28, dy * 28); ctx.stroke(); ctx.fillStyle = "#d946ef"; ctx.beginPath(); ctx.arc(dx * 30, dy * 30, action.startsWith("skill") ? 7 : 4, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-sideX * 12, -sideY * 12); ctx.lineTo(sideX * 12, sideY * 12); ctx.stroke(); ctx.strokeStyle = "#fef9c3"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx * 6, dy * 6); ctx.lineTo(dx * 28, dy * 28); ctx.stroke(); }
  ctx.restore();
}

function drawEnemies(camX, camY) {
  const now = performance.now() / 1000;
  for (const enemy of state.world.enemies) {
    if (enemy.hp <= 0) continue;
    const x = enemy.x - camX;
    const y = enemy.y - camY;
    if (x < -180 || y < -180 || x > innerWidth+180 || y > innerHeight+220) continue;
    const skinColor = enemy.skinColor || enemy.type.color;

    ctx.fillStyle = skinColor + "33";
    ctx.beginPath();
    ctx.ellipse(x, y + enemy.r * 0.72, enemy.r * 1.1, enemy.r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    const vx = enemy.moveVX || 0;
    const vy = enemy.moveVY || 0;
    const dir = enemy.facing || vecToDirection(vx, vy, "down", 2.0);

    let action = "idle";
    if (now - enemy.lastAttack < 0.28) action = "attack";
    else if (Math.hypot(vx, vy) > 8) action = "walk";

    const spritePath = LOCAL_SPRITE_PATHS.enemy[enemy.type.id];
    const sprite = spritePath ? getImage(spritePath) : null;
    let drawn = false;
    if (enemy.boss) {
      const bossAction = now < enemy.immuneUntil ? "hurt" : action;
      const bossFrame = BOSS_SHEET_PROFILE.directionFrames?.[dir] || BOSS_SHEET_PROFILE.directionFrames.down;
      if (USE_BOSS_FRAME_IMAGES) {
        drawn = drawFrameSequence((frame) => getBossFramePath("level_01", bossAction, dir, frame), dir, x, y, enemy.r * 5.95, bossAction === "attack" ? 10 : 7, {
          yAnchor: BOSS_SHEET_PROFILE.yAnchor,
          normalizeFrame: true,
          frameSequence: bossFrame?.seq || EIGHT_DIRECTION_FRAME_SEQUENCE
        });
      }
      if (!drawn) {
        const bossPath = getBossSheetPath("level_01", bossAction);
        drawn = drawFromSpritesheet(bossPath, bossAction, dir, x, y, enemy.r * 5.4, bossAction === "attack" ? 10 : 7, {
          cols: BOSS_SHEET_PROFILE.cols,
          rows: BOSS_SHEET_PROFILE.rows,
          rowMap: BOSS_SHEET_PROFILE.rowMap,
          rowOverride: bossFrame?.row,
          yAnchor: BOSS_SHEET_PROFILE.yAnchor,
          normalizeFrame: true,
          frameSequence: bossFrame?.seq || EIGHT_DIRECTION_FRAME_SEQUENCE
        });
      }
    }
    if (!drawn && enemy.spriteSheetPath) {
      drawn = drawFromSpritesheet(enemy.spriteSheetPath, "walk", dir, x, y, enemy.r * 4.9, action === "attack" ? 11 : 7.5, {
        cols: 6,
        rows: 8,
        rowMap: EIGHT_DIRECTION_ROW_MAP,
        frameCount: 6,
        yAnchor: 0.9,
        normalizeFrame: true,
        targetHeight: enemy.r * 3.95,
        frameOffset: enemy.animOffset || 0
      });
    }
    if (!drawn && sprite) {
      const fallbackSize = enemy.r * 4.4;
      ctx.drawImage(sprite, x - fallbackSize / 2, y - fallbackSize * 0.72, fallbackSize, fallbackSize);
      drawn = true;
    }
    if (!drawn && USE_ENEMY_SPRITESHEETS) {
      const sheetPath = getEnemySheetPath(enemy.type.id, action);
      const idleSheetPath = getEnemySheetPath(enemy.type.id, "idle");
      const walkSheetPath = getEnemySheetPath(enemy.type.id, "walk");
      const size = enemy.r * 3.6;
      drawn = drawFromSpritesheet(sheetPath, action, dir, x, y, size, action === "attack" ? 14 : 9, { yAnchor: 0.86, normalizeFrame: true, targetHeight: enemy.r * 3.2 })
        || drawFromSpritesheet(walkSheetPath, "walk", dir, x, y, size, 9, { yAnchor: 0.86, normalizeFrame: true, targetHeight: enemy.r * 3.2 })
        || drawFromSpritesheet(idleSheetPath, "idle", dir, x, y, size, 5, { yAnchor: 0.86, normalizeFrame: true, targetHeight: enemy.r * 3.2 });
    }
    if (!drawn) drawProceduralEnemy(enemy, x, y);

    ctx.strokeStyle = enemy.boss ? "#facc15" : (enemy.elite ? "#fef08a" : skinColor);
    ctx.lineWidth = enemy.boss ? 4 : (enemy.elite ? 3 : 1.5);
    ctx.beginPath();
    ctx.arc(x, y, enemy.r + (enemy.elite ? 4 : 2), 0, Math.PI * 2);
    ctx.stroke();

    const hpRatio = clamp(enemy.hp / enemy.maxHp, 0, 1);
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(x - 18, y - enemy.r - 13, 36, 5);
    ctx.fillStyle = enemy.boss ? "#facc15" : (enemy.elite ? "#f59e0b" : "#22c55e");
    ctx.fillRect(x - 18, y - enemy.r - 13, 36 * hpRatio, 5);
    if (enemy.boss) {
      ctx.font = "700 12px system-ui";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0,0,0,0.72)";
      ctx.fillRect(x - 68, y - enemy.r - 35, 136, 16);
      ctx.fillStyle = "#fef3c7";
      ctx.fillText(enemy.bossName || "Boss", x, y - enemy.r - 23);
    }
  }
}




function drawPlayer(camX, camY) {
  const p = state.player;
  const cls = CLASS_DEFS[p.classId];
  const x = p.x - camX;
  const y = p.y - camY;

  const moving = (
    state.keysDown.has("KeyW") || state.keysDown.has("ArrowUp")
    || state.keysDown.has("KeyS") || state.keysDown.has("ArrowDown")
    || state.keysDown.has("KeyA") || state.keysDown.has("ArrowLeft")
    || state.keysDown.has("KeyD") || state.keysDown.has("ArrowRight")
  ) && !state.overlay;

  let action = "idle";
  let actionStartedAt = null;
  let actionDuration = null;
  const now = performance.now() / 1000;
  if (now - p.lastSkill2 < PLAYER_ACTION_VISUAL_DURATIONS.skill_2) {
    action = "skill_2";
    actionStartedAt = p.lastSkill2;
    actionDuration = PLAYER_ACTION_VISUAL_DURATIONS.skill_2;
  } else if (now - p.lastSkill1 < PLAYER_ACTION_VISUAL_DURATIONS.skill_1) {
    action = "skill_1";
    actionStartedAt = p.lastSkill1;
    actionDuration = PLAYER_ACTION_VISUAL_DURATIONS.skill_1;
  } else if (now - p.lastBasic < PLAYER_ACTION_VISUAL_DURATIONS.attack_basic) {
    action = "attack_basic";
    actionStartedAt = p.lastBasic;
    actionDuration = PLAYER_ACTION_VISUAL_DURATIONS.attack_basic;
  } else if (moving && p.running) action = "run";
  else if (moving) action = "walk";

  const dir = p.facing || vecToDirection(p.dirX, p.dirY, "down", 0.05);
  let drawn = false;
  if(p.walkX!==undefined){
    const travelled=Math.hypot(p.x-p.walkX,p.y-p.walkY);
    if(moving && travelled<32)p.walkPhase=((p.walkPhase||0)+travelled/17)%40;
  }
  p.walkX=p.x;p.walkY=p.y;
  if (USE_PLAYER_SPRITESHEETS) {
    const renderAction = action;
    const renderStartedAt = renderAction === action ? actionStartedAt : null;
    const renderDuration = renderAction === action ? actionDuration : null;
    const profile = PLAYER_COMBAT_ACTIONS.has(renderAction)
      ? (PLAYER_COMBAT_SHEET_PROFILES[p.classId] || PLAYER_COMBAT_SHEET_PROFILES.warrior)
      : (PLAYER_SHEET_PROFILES[p.classId] || PLAYER_SHEET_PROFILES.warrior);
    const hasTrueDirection = profile.trueDiagonals && Object.prototype.hasOwnProperty.call(profile.rowMap || {}, dir);
    const visualDir = hasTrueDirection ? { baseDir: dir, rotation: 0, offsetX: 0 } : getDiagonalSpriteTransform(dir, p.classId);
    const baseDir = hasTrueDirection ? dir : getCardinalDirection(visualDir.baseDir);
    const sheetPath = getPlayerSheetPath(p.classId, renderAction);

    const directionFrame = profile.directionFrames?.[baseDir] || profile.directionFrames?.down || null;
    const frameSequence = renderAction === "idle"
      ? [directionFrame?.idle ?? 0]
      : ((renderAction === "walk" || renderAction === "run") ? getPlayerWalkFrameSequence(p.classId) : (directionFrame?.seq || EIGHT_DIRECTION_FRAME_SEQUENCE));
    const flipX = !hasTrueDirection && profile.mirrorLeft && baseDir === "left";
    const size = p.r * 5.15;
    const drawOpts = {
      cols: profile.cols,
      rows: profile.rows,
      rowMap: profile.rowMap,
      rowOverride: directionFrame?.row,
      yAnchor: profile.yAnchor,
      frameSequence,
      flipX,
      rotation: visualDir.rotation,
      offsetX: visualDir.offsetX,
      normalizeFrame: true,
      targetHeight: p.r * 4.25,
      animationStart: renderStartedAt,
      animationDuration: renderDuration
    };
    const canUseMovementFrames = renderAction === "idle" || renderAction === "walk" || renderAction === "run";
    if (USE_PLAYER_FRAME_IMAGES && hasTrueDirection && canUseMovementFrames) {
      drawn = drawFrameSequence((frame) => getPlayerFramePath(p.classId, renderAction, baseDir, frame), baseDir, x, y, p.r * 4.45, p.running ? 13 : 9, {
        yAnchor: profile.yAnchor,
        normalizeFrame: true,
        frameSequence,
        phase:renderAction==="idle"?0:(p.walkPhase||0),
        offsetY: 0
      });
    }
    if(!drawn && PLAYER_COMBAT_ACTIONS.has(renderAction)){
      drawn=drawFromSpritesheet(sheetPath,action,baseDir,x,y,size,10,drawOpts);
    }
    if(!drawn){
      for(const dir of [baseDir,"down"]){
        drawn=drawFrameSequence(frame=>getPlayerFramePath(p.classId,"walk",dir,frame),dir,x,y,p.r*4.45,1,
          {normalizeFrame:true,yAnchor:profile.yAnchor,frameSequence:[0]});
        if(drawn)break;
      }
    }
  }
  if (!drawn) drawProceduralPlayer(p, cls, x, y, moving, action);
  // Player name/class stays in the HUD to keep the action view clear.
}




function drawProjectiles(camX, camY) {
  for (const proj of state.world.projectiles) {
    const x = proj.x - camX;
    const y = proj.y - camY;
    const angle = Math.atan2(proj.vy || 0, proj.vx || 1);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (proj.kind === "arrow" || proj.kind === "poison_arrow") {
      ctx.strokeStyle = "rgba(254,249,195,0.55)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      ctx.strokeStyle = proj.kind === "poison_arrow" ? "#22c55e" : (proj.color || "#d9f99d");
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.fillStyle = "#fef9c3";
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(7, -5);
      ctx.lineTo(7, 5);
      ctx.closePath();
      ctx.fill();
    } else {
      const gradient = ctx.createRadialGradient(0, 0, 1, 0, 0, proj.r * 2.4);
      gradient.addColorStop(0, "#ffffff");
      gradient.addColorStop(0.35, proj.kind === "fireball" ? "#fb923c" : (proj.color || "#f8fafc"));
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, proj.r * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = proj.kind === "fireball" ? "#fed7aa" : (proj.color || "#f8fafc");
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, proj.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}


function drawFx(camX, camY) {
  for (const fx of state.world.fx) {
    const alpha = clamp(fx.ttl / fx.baseTtl, 0, 1);
    const x = fx.x - camX;
    const y = fx.y - camY;
    const size = fx.size;
    const img = getImage(fx.imagePath);
    ctx.globalAlpha = alpha;
    if (img) ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    else {
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.beginPath();
      ctx.arc(x, y, size / 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}


function drawLoot(camX, camY) {
  const t = performance.now() / 1000;
  for (const loot of state.world.loot) {
    const x = loot.x - camX;
    const y = loot.y - camY + Math.sin(t * 4 + loot.x * 0.01) * 2;
    const spritePath = loot.kind === "equipment" && loot.item ? getItemIconPath(loot.item) : (LOCAL_SPRITE_PATHS.item[loot.kind] || ITEM_ICON_PATHS[loot.kind]);
    const sprite = spritePath ? getImage(spritePath) : null;
    if (sprite) {
      const rarity = loot.kind === "equipment" && loot.item ? (RARITIES[loot.item.rarity] || RARITIES.common) : null;
      const size = loot.kind === "equipment" ? 34 : (loot.kind === "xp" ? 24 : 28);
      if (rarity) {
        ctx.save();
        ctx.shadowColor = rarity.color;
        ctx.shadowBlur = 12;
        ctx.strokeStyle = rarity.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") ctx.roundRect(x - size / 2 - 4, y - size / 2 - 4, size + 8, size + 8, 8);
        else ctx.rect(x - size / 2 - 4, y - size / 2 - 4, size + 8, size + 8);
        ctx.stroke();
        ctx.restore();
      }
      ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
      continue;
    }
    if (loot.kind === "xp") {
      const glow = 7 + Math.sin(t * 7) * 1.5;
      ctx.fillStyle = "rgba(103,240,200,0.22)";
      ctx.beginPath(); ctx.arc(x, y, glow + 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#67f0c8";
      ctx.beginPath(); ctx.arc(x, y, glow, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#eafffb";
      ctx.beginPath(); ctx.arc(x - 2, y - 2, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (loot.kind === "gold") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff3a3"; ctx.stroke();
    } else if (loot.kind === "equipment" && loot.item) {
      const color = loot.item.iconColor || "#e5e7eb";
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(x - 11, y - 11, 22, 22);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 11, y - 11, 22, 22);
      ctx.fillStyle = color;
      if (loot.item.slot === "weapon") ctx.fillRect(x - 2, y - 10, 4, 20);
      else if (loot.item.slot === "necklace") { ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.stroke(); }
      else ctx.fillRect(x - 7, y - 7, 14, 14);
    } else if (loot.kind === "manaPotion") {
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(x - 6, y - 8, 12, 16);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(x - 3, y - 5, 6, 10);
    } else {
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(x - 6, y - 6, 12, 12);
      ctx.fillStyle = "#fff";
      ctx.fillRect(x - 2, y - 5, 4, 10);
      ctx.fillRect(x - 5, y - 2, 10, 4);
    }
  }
}


function wrapNotificationText(text, maxWidth) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !line) {
      line = test;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function drawNotifications() {
  if (!state.notifications.length) return;
  const compact=innerHeight<540;
  const maxWidth=Math.min(700,Math.max(260,innerWidth-(compact?390:32)));
  let y=compact?55:152;
  ctx.save();
  ctx.font = "14px Segoe UI";
  for (const note of state.notifications.slice(compact?-1:-2)) {
    const lines = wrapNotificationText(note.text, maxWidth - 26);
    const textWidth = Math.max(...lines.map((line) => ctx.measureText(line).width), 0);
    const width = Math.min(maxWidth, Math.max(260, textWidth + 26));
    const height = 16 + lines.length * 18;
    const x = Math.round((innerWidth - width) / 2);
    ctx.fillStyle = "rgba(2, 12, 22, 0.84)";
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = "rgba(238, 196, 96, 0.72)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = note.color;
    lines.forEach((line, index) => ctx.fillText(line, x + 13, y + 18 + index * 18));
    y += height + 8;
  }
  ctx.restore();
}

function drawMiniMap() {
  const world = state.world;
  const mmW = DOM.miniMap.width;
  const mmH = DOM.miniMap.height;
  miniCtx.fillStyle = "#07121f";
  miniCtx.fillRect(0, 0, mmW, mmH);

  const sx = mmW / world.width;
  const sy = mmH / world.height;

  miniCtx.fillStyle = "rgba(100, 160, 190, 0.28)";
  for (const o of world.obstacles) {
    if (o.kind === "wall") miniCtx.fillRect(o.x * sx, o.y * sy, o.w * sx, o.h * sy);
  }

  for (const npc of world.npcs) {
    miniCtx.fillStyle = state.quest.talked.has(npc.id) ? "#10b981" : "#facc15";
    miniCtx.fillRect(npc.x * sx - 2, npc.y * sy - 2, 4, 4);
  }
  for (const walker of world.walkers) {
    miniCtx.fillStyle = "#94a3b8";
    miniCtx.fillRect(walker.x * sx - 1, walker.y * sy - 1, 2, 2);
  }
  miniCtx.fillStyle = "#ef4444";
  for (const enemy of world.enemies) {
    miniCtx.fillRect(enemy.x * sx - 1.2, enemy.y * sy - 1.2, 2.4, 2.4);
  }

  if (world.gate) {
    miniCtx.fillStyle = world.gate.open ? "#22c55e" : "#a855f7";
    miniCtx.fillRect(world.gate.x * sx - 3, world.gate.y * sy - 3, 6, 6);
  }

  if (world.portals) {
    for (const portal of world.portals) {
      miniCtx.fillStyle = portal.color || "#facc15";
      const px = portal.x * sx;
      const py = portal.y * sy;
      miniCtx.beginPath();
      miniCtx.moveTo(px, py - 5);
      miniCtx.lineTo(px + 5, py + 5);
      miniCtx.lineTo(px - 5, py + 5);
      miniCtx.closePath();
      miniCtx.fill();
    }
  }

  if (world.master) {
    miniCtx.fillStyle = state.quest.voteUnlocked ? "#facc15" : "#c084fc";
    miniCtx.fillRect(world.master.x * sx - 3, world.master.y * sy - 3, 6, 6);
  }

  if (getSceneRegionConfig()) {
    miniCtx.fillStyle = "rgba(245, 222, 179, 0.9)";
    miniCtx.font = "10px Georgia";
    miniCtx.fillText(world.regionLabel || "Region", 8, 14);
  }

  const remaining = getRequiredFactionRegions().filter(id=>!getRegionProgress(id).talked);
  const next = waypoint(world,state.quest,getSceneRegionConfig(),remaining);
  const cue=document.getElementById("next-stop");
  let hint="";
  if(next){
    const {point,label,range}=next;
    const dx=point.x-state.player.x,dy=point.y-state.player.y;
    const near=Math.hypot(dx,dy)<range;
    const arrow=["→","↘","↓","↙","←","↖","↑","↗"][(Math.round(Math.atan2(dy,dx)*4/Math.PI)+8)%8];
    hint=(near?"Agir · E":arrow)+" "+label;
    miniCtx.save();
    miniCtx.beginPath();
    miniCtx.arc(point.x*sx,point.y*sy,8,0,2*Math.PI);
    miniCtx.strokeStyle="#07121f";miniCtx.lineWidth=5;miniCtx.stroke();
    miniCtx.strokeStyle=near?"#8dffd8":"#ffe481";miniCtx.lineWidth=2.5;miniCtx.stroke();
    miniCtx.restore();
  }
  if(cue.textContent!==hint)cue.textContent=hint;
  miniCtx.fillStyle = "#67f0c8";
  miniCtx.fillRect(state.player.x * sx - 2.6, state.player.y * sy - 2.6, 5.2, 5.2);
}

function draw() {
  if (!state.world || !state.player) {
    ctx.fillStyle = "#020814";
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
    return;
  }

  const camX = state.camera.x;
  const camY = state.camera.y;
  drawTiles(camX, camY);
  drawDecor(camX, camY);
  drawPortals(camX, camY);
  drawGate(camX, camY);
  drawLoot(camX, camY);
  drawNpcs(camX, camY);
  drawEnemies(camX, camY);
  drawProjectiles(camX, camY);
  drawFx(camX, camY);
  drawPlayer(camX, camY);
  drawNotifications();
  drawMiniMap();
}

function isNear(entity, x, y, range) {
  return Math.hypot(entity.x - x, entity.y - y) <= range;
}

function getPersonaForNpc(npc) {
  if (!npc || !npc.archetype || !Array.isArray(state.personas)) return null;
  return state.personas.find((persona) => persona.id === npc.archetype) || null;
}

function buildNpcPromptContext(npc) {
  const scene = state.currentScene || {};
  const region = getRegionDefinition(npc?.regionId) || state.world?.region || {};
  const persona = getPersonaForNpc(npc);
  return {
    level: scene.id,
    dilemma: scene.theme,
    region: region.label,
    npc: npc ? { name: npc.name, role: npc.role, archetype: npc.archetype, viewpoint: npc.dialogue?.viewpoint } : null,
    persona,
    worldFacts: state.worldLore?.factsBank || [],
    instruction: "Répondre en français simple, 3 à 5 lignes maximum, sans dire qu'une solution morale est la seule bonne. Relancer l'élève avec une question courte."
  };
}

function buildNpcLine(npc) {
  const dialogue = npc.dialogue || {};
  return dialogue.shortLine || `${npc.name} défend une lecture du dilemme.`;
}

function appendChatLine(text, author) {
  const line = document.createElement("div");
  line.className = `chat-line ${author === "player" ? "chat-player" : "chat-npc"}`;
  line.textContent = fixText(text);
  DOM.chatLog.appendChild(line);
  DOM.chatLog.scrollTop = DOM.chatLog.scrollHeight;
}

function generateNpcAnswer(npc, playerText, mode = "free") {
  const dialogue = npc.dialogue || {};
  const lower = String(playerText || "").toLowerCase();
  if (mode === "position") return `${dialogue.viewpoint || buildNpcLine(npc)} Quelle valeur te semble la plus importante ici ?`;
  if (mode === "consequence") return `${dialogue.consequence || "Chaque choix protège quelque chose et expose autre chose."} Qu'est-ce qui te paraît le plus grave ?`;
  if (mode === "counter") return `${dialogue.counter || "L'autre camp voit un risque que je ne veux pas effacer."} Que répondrais-tu à cette objection ?`;
  if (mode === "reward") return `${dialogue.rewardHint || "Si tu aides la zone, tu recevras une récompense de quête."} Cette aide ne t'oblige pas à voter pour moi.`;
  if (lower.includes("pourquoi")) return `Parce que ce dilemme oppose plusieurs biens: ${dialogue.values?.join(", ") || "progrès, prudence et justice"}. On doit choisir ce qu'on accepte de risquer.`;
  if (lower.includes("autre") || lower.includes("contre")) return `${dialogue.counter || "L'autre camp rappelle une conséquence que je ne dois pas balayer."}`;
  if (lower.includes("vote") || lower.includes("choix")) return "Ton vote final doit venir de ta justification, pas de ma récompense. Essaie de nommer la valeur que tu veux protéger en premier.";
  return `${dialogue.viewpoint || buildNpcLine(npc)} Je peux développer si tu me demandes une conséquence, une objection ou un exemple.`;
}

function renderChatChoices(npc) {
  if (!DOM.chatChoices) return;
  DOM.chatChoices.innerHTML = "";
  const questKinds = [];
  const config = getSceneRegionConfig();
  if (npc.questGiver && config) {
    if (npc.regionId === config.start || npc.id === state.world?.master?.id) questKinds.push(["explore", "Quête: explorer les zones"]);
    else {
      const region = getRegionDefinition(npc.regionId);
      questKinds.push(["main", `Quête: ${region?.questTitle || "comprendre la zone"}`]);
      questKinds.push(["optional", `Aide locale: ${region?.questOptional || "stabiliser la zone"}`]);
    }
  }
  if (questKinds.length) {
    const questArea = document.createElement("div");
    questArea.className = "quest-choice-area";
    const labelNode = document.createElement("span");
    labelNode.className = "quest-choice-label";
    labelNode.textContent = "Quêtes disponibles";
    questArea.appendChild(labelNode);
    for (const [kind, label] of questKinds) {
      const quest = getQuestRecordForNpc(npc, kind);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "chat-choice quest-action";
      button.dataset.quest = kind;
      button.textContent = state.quest.acceptedQuests?.[quest?.id] ? `${label} [suivie]` : label;
      button.disabled = !!state.quest.acceptedQuests?.[quest?.id] || (kind === "optional" && getRegionProgress(npc.regionId).optional);
      questArea.appendChild(button);
    }
    DOM.chatChoices.appendChild(questArea);
  }
  const choices = [
    ["position", "Ton point de vue"],
    ["consequence", "Conséquences"],
    ["counter", "Objection"],
    ["reward", "Quête"],
    ["free", "Question libre"]
  ];
  for (const [key, label] of choices) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chat-choice";
    button.dataset.choice = key;
    button.textContent = label;
    DOM.chatChoices.appendChild(button);
  }
}

function askGuidedNpcQuestion(key) {
  if (!state.chatNpc) return;
  if (key === "free") {
    DOM.chatInput.focus();
    return;
  }
  const labels = { position: "Explique ton point de vue.", consequence: "Quelles conséquences ?", counter: "Que dirait l'autre camp ?", reward: "Quelle quête proposes-tu ?" };
  appendChatLine(labels[key] || "Explique.", "player");
  appendChatLine(generateNpcAnswer(state.chatNpc, labels[key], key), "npc");
}

function markNpcConversation(npc) {
  if (state.quest.talked.has(npc.id)) return;
  state.quest.talked.add(npc.id);
  npc.spoken = true;
  if (npc.regionId) {
    const progress = getRegionProgress(npc.regionId);
    progress.talked = true;
    const region = getRegionDefinition(npc.regionId);
    addJournalEntry(`Point de vue entendu: ${npc.name} (${region?.label || npc.role}).`, npc.regionId);
    addJournalEntry(`Question clé: ${npc.dialogue?.consequence || "Quelle conséquence acceptes-tu ?"}`, npc.regionId);
  }
  addNotification(`Point de vue ajoute au journal: ${npc.name}.`, 2.4, "#67f0c8");
  renderQuestJournal();
  updateHud();
  updateGuideText();
}

function openNpcChat(npc) {
  state.chatNpc = npc;
  state.overlay = "chat";
  DOM.chatPanel.classList.remove("hidden");
  DOM.chatName.textContent = npc.name;
  DOM.chatLog.innerHTML = "";
  if (DOM.chatContext) {
    const region = getRegionDefinition(npc.regionId);
    DOM.chatContext.textContent = region ? `${region.label} - ${region.questTitle || "Point de vue"}` : "Dialogue de faction";
  }
  appendChatLine(buildNpcLine(npc), "npc");
  appendChatLine("Tu peux utiliser les boutons pour interagir ou écrire dans le chat.", "npc");
  renderChatChoices(npc);
  DOM.chatInput.value = "";
  DOM.chatInput.focus();
  markNpcConversation(npc);
}

function sendChatMessage() {
  if (state.overlay !== "chat" || !state.chatNpc) return;
  const raw = DOM.chatInput.value.trim();
  if (!raw) return;
  appendChatLine(raw, "player");
  appendChatLine(generateNpcAnswer(state.chatNpc, raw, "free"), "npc");
  DOM.chatInput.value = "";
}

function closeChat() {
  DOM.chatPanel.classList.add("hidden");
  state.overlay = null;
  state.chatNpc = null;
}

function renderQuestJournal() {
  if (!DOM.questList) return;
  const config = getSceneRegionConfig();
  DOM.questList.innerHTML = "";
  if (!config) {
    DOM.questList.innerHTML = "<li>Journal disponible surtout dans le prototype level 1.</li>";
    renderQuestTracker();
    return;
  }
  const current = getRegionDefinition(state.currentRegion);
  if (DOM.questLore) {
    DOM.questLore.textContent = `${state.currentScene?.theme || "Dilemme"} - Carte actuelle: ${current?.label || "Village"}. Accepte les quêtes des chefs pour suivre ton chemin.`;
  }
  const quests = getAcceptedQuestList();
  if (!quests.length) {
    const item = document.createElement("li");
    item.className = "quest-active";
    item.innerHTML = "<strong>Aucune quête acceptée</strong><p>Parle au chef du village et accepte la quête d'exploration. Elle t'indiquera les zones à visiter et les chefs a rencontrer.</p>";
    DOM.questList.appendChild(item);
  }
  for (const quest of quests) {
    const item = document.createElement("li");
    const done = questIsDone(quest);
    item.className = done ? "quest-done" : "quest-active";
    const objectives = getQuestObjectives(quest).map((objective) => `<p class="quest-secondary">${objective.done ? "[x]" : "[ ]"} ${escapeHtml(objective.text)}</p>`).join("");
    item.innerHTML = `<strong>${escapeHtml(quest.title)}</strong><span>${done ? "terminée" : "en cours"}</span><p>${escapeHtml(quest.desc || "")}</p>${objectives}`;
    DOM.questList.appendChild(item);
  }
  for (const entry of state.quest.journalEntries.slice(-6)) {
    const item = document.createElement("li");
    item.className = "quest-note";
    item.textContent = entry.text;
    DOM.questList.appendChild(item);
  }
  renderQuestTracker();
}

function openQuestJournal() {
  if (!DOM.questPanel) return;
  renderQuestJournal();
  state.overlay = "journal";
  DOM.questPanel.classList.remove("hidden");
}

function closeQuestJournal() {
  DOM.questPanel?.classList.add("hidden");
  if (state.overlay === "journal") state.overlay = null;
}

function openMasterCouncil() {
  if (!state.world?.master) return;
  if (!allRequiredFactionsHeard()) {
    openNpcChat(state.world.master);
    return;
  }
  openVotePanel();
}

function renderMerchant() {
  const p = state.player;
  if (!p) return;
  if (DOM.merchantGold) DOM.merchantGold.textContent = `Or disponible: ${Math.round(p.gold)}`;
  if (DOM.merchantStock) {
    DOM.merchantStock.innerHTML = SHOP_OFFERS.map((offer) => {
      const icon = offer.icon || (offer.kind === "equipment" ? getEquipmentIconPath(p.classId, offer.slot) : ITEM_ICON_PATHS[offer.kind]);
      const disabled = p.gold < offer.price || (offer.kind === "equipment" && firstEmptyInventorySlot() < 0);
      return `<button class="merchant-offer" type="button" data-buy-offer="${offer.id}" ${disabled ? "disabled" : ""}>
        <img src="${icon}" alt="">
        <span><strong>${escapeHtml(offer.label)}</strong><small>${escapeHtml(offer.desc)}</small></span>
        <b>${offer.price} or</b>
      </button>`;
    }).join("");
  }
  if (DOM.merchantSellList) {
    const sellables = p.inventory
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => canSellItem(item));
    if (!sellables.length) {
      DOM.merchantSellList.innerHTML = `<div class="merchant-empty">Aucun loot vendable pour le moment. Les équipements trouvés sur les ennemis apparaîtront ici.</div>`;
    } else {
      DOM.merchantSellList.innerHTML = sellables.map(({ item, index }) => {
        const icon = getItemIconPath(item);
        const rarity = RARITIES[item.rarity] || RARITIES.common;
        return `<button class="merchant-sell-item rarity-${item.rarity || "common"}" type="button" data-sell-index="${index}">
          ${icon ? `<img src="${icon}" alt="">` : ""}
          <span><strong>${escapeHtml(item.name)}</strong><small style="color:${rarity.color}">${SLOT_LABELS[item.slot]} - ${rarity.label}</small></span>
          <b>Vendre ${getSellValue(item)} or</b>
        </button>`;
      }).join("");
    }
  }
}

function openMerchant() {
  state.overlay = "merchant";
  renderMerchant();
  DOM.merchantPanel.classList.remove("hidden");
}

function closeMerchant() {
  DOM.merchantPanel.classList.add("hidden");
  if (state.overlay === "merchant") state.overlay = null;
}

function buyShopOffer(offerId) {
  const p = state.player;
  const offer = SHOP_OFFERS.find((entry) => entry.id === offerId);
  if (!p || !offer) return;
  if (p.gold < offer.price) { addNotification("Or insuffisant.", 1.9, "#ff8c8c"); return; }
  if (offer.kind === "equipment" && firstEmptyInventorySlot() < 0) { addNotification("Inventaire plein.", 2.0, "#ff8c8c"); return; }
  p.gold -= offer.price;
  if (offer.kind === "healthPotion") p.potions += 1;
  else if (offer.kind === "manaPotion") p.manaPotions += 1;
  else if (offer.kind === "equipment") addItemToInventory(createShopEquipment(offer.slot, offer.rarity));
  playSfx(offer.kind === "equipment" ? "equipWeapon" : "shopBuySell", 0.34);
  addNotification(`${offer.label} acheté.`, 1.9, "#67f0c8");
  updateHud();
  renderInventory();
  renderMerchant();
}

function sellInventoryItem(index) {
  const p = state.player;
  if (!p || !p.inventory[index]) return;
  const item = p.inventory[index];
  if (!canSellItem(item)) { addNotification("Le marchand reprend seulement les loots d'équipement.", 2.1, "#ffc857"); return; }
  const value = getSellValue(item);
  p.inventory[index] = null;
  p.gold += value;
  playSfx("shopBuySell", 0.32);
  addNotification(`${item.name} vendu pour ${value} or.`, 2.2, "#facc15");
  updateHud();
  renderInventory();
  renderMerchant();
}

function buyPotion() {
  buyShopOffer("healthPotion");
}

function buyManaPotion() {
  buyShopOffer("manaPotion");
}

function buyWeapon() {
  buyShopOffer("weapon_magic");
}

function buyArmor() {
  buyShopOffer("chest_magic");
}

function usePotion() {
  const p = state.player;
  const stats = getEffectiveStats();
  if (!p || p.potions <= 0) { addNotification("Aucune potion soin.", 1.5, "#ff8c8c"); return; }
  if (p.hp >= stats.maxHp) { addNotification("Vie déjà au maximum.", 1.5, "#ffc857"); return; }
  p.potions -= 1;
  p.hp = Math.min(stats.maxHp, p.hp + Math.round(stats.maxHp * 0.45));
  playSfx("itemUse", 0.55);
  addNotification("Potion soin utilisée.", 1.8, "#67f0c8");
  updateHud();
  renderInventory();
}

function useManaPotion() {
  const p = state.player;
  const stats = getEffectiveStats();
  if (!p || p.manaPotions <= 0) { addNotification("Aucune potion mana.", 1.5, "#ff8c8c"); return; }
  if (p.mana >= stats.maxMana) { addNotification("Mana déjà au maximum.", 1.5, "#ffc857"); return; }
  p.manaPotions -= 1;
  p.mana = Math.min(stats.maxMana, p.mana + Math.round(stats.maxMana * 0.55));
  playSfx("itemUse", 0.55);
  addNotification("Potion mana utilisée.", 1.8, "#67f0c8");
  updateHud();
  renderInventory();
}

function useHealthPotionFromInventory(index) {
  const p = state.player;
  const stats = getEffectiveStats();
  if (!p || p.hp >= stats.maxHp) return;
  p.inventory[index] = null;
  p.hp = Math.min(stats.maxHp, p.hp + Math.round(stats.maxHp * 0.45));
  playSfx("itemUse", 0.55);
  updateHud();
  renderInventory();
}

function useManaPotionFromInventory(index) {
  const p = state.player;
  const stats = getEffectiveStats();
  if (!p || p.mana >= stats.maxMana) return;
  p.inventory[index] = null;
  p.mana = Math.min(stats.maxMana, p.mana + Math.round(stats.maxMana * 0.55));
  playSfx("itemUse", 0.55);
  updateHud();
  renderInventory();
}

function openVotePanel() {
  const scene = state.currentScene;
  state.overlay = "vote";
  DOM.votePanel.classList.remove("hidden");
  const [,question,,objection]=dossier(scene);
  DOM.voteDilemma.textContent=question+" "+objection;
  document.getElementById("vote-context").textContent=scene.narrative.context;
  DOM.voteJustification.value = "";
  DOM.voteOptions.innerHTML = "";

  let exits = Array.isArray(scene.exits) ? scene.exits : [];
  if (!exits.length && scene.narrative && Array.isArray(scene.narrative.exits)) exits = scene.narrative.exits;
  if (!exits.length) exits = [{ id: "A", description: "Option A" }, { id: "B", description: "Option B" }];

  state.voteChoice = null;
  exits.forEach((exit, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "vote-option";
    button.textContent = fixText(exit.description || "Option");
    button.addEventListener("click", () => {
      state.voteChoice = { ...exit, index };
      for (const node of DOM.voteOptions.querySelectorAll(".vote-option")) {
        node.classList.remove("selected");
      }
      button.classList.add("selected");
    });
    DOM.voteOptions.appendChild(button);
  });
}

function closeVotePanel() {
  DOM.votePanel.classList.add("hidden");
  if (state.overlay === "vote") state.overlay = null;
}

function advanceToNextScene(preferredTargetId) {
  const currentIdx = state.sceneOrder.indexOf(state.currentScene.id);
  let nextId = null;
  if (preferredTargetId && state.scenes[preferredTargetId] && preferredTargetId !== "level_0") nextId = preferredTargetId;
  if (!nextId) {
    const nextIdx = currentIdx + 1;
    if (nextIdx < state.sceneOrder.length) nextId = state.sceneOrder[nextIdx];
  }
  if (!nextId) {
    addNotification("Campagne terminée. Bravo médiateur.", 4, "#67f0c8");
    return;
  }
  loadSceneById(nextId, true);
}

function submitVote() {
  if (!state.voteChoice) {
    addNotification("Choisis une option avant de valider.", 2.2, "#ff8c8c");
    return;
  }
  const justification = DOM.voteJustification.value.trim();
  if (justification.length < 20) {
    addNotification("Justification trop courte (20+ caractères).", 2.4, "#ff8c8c");
    return;
  }

  state.history.push({
    sceneId: state.currentScene.id,
    choiceId: state.voteChoice.id,
    target: state.voteChoice.target || null,
    justification,
    timestamp: Date.now()
  });
  closeVotePanel();
  addNotification("Vote enregistré. Transition en cours...", 2.8, "#67f0c8");
  advanceToNextScene(state.voteChoice.target || null);
}


function interactionAction() {
  if (!state.world || !state.player) return;

  if (state.overlay === "chat") {
    closeChat();
    return;
  }
  if (state.overlay === "merchant") {
    closeMerchant();
    return;
  }
  if (state.overlay === "inventory") {
    closeInventory();
    return;
  }
  if (state.overlay === "grimoire") {
    closeGrimoire();
    return;
  }
  if (state.overlay === "journal") {
    closeQuestJournal();
    return;
  }
  if (state.overlay === "vote") return;

  const p = state.player;
  if (state.world.master && isNear(state.world.master, p.x, p.y, 90)) {
    openMasterCouncil();
    return;
  }

  const merchant = state.world.merchants.find((m) => isNear(m, p.x, p.y, m.interactionRange || 78));
  if (merchant) {
    openMerchant();
    return;
  }

  const talkable = state.world.npcs.find((npc) => isNear(npc, p.x, p.y, 82));
  if (talkable) {
    openNpcChat(talkable);
    return;
  }

  const portal = (state.world.portals || []).find((entry) => Math.hypot(p.x - entry.x, p.y - entry.y) < 88);
  if (portal) {
    transitionToRegion(portal.target, portal.arrival || null);
    return;
  }

  const gate = state.world.gate;
  if (gate && Math.hypot(p.x - gate.x, p.y - gate.y) < 88) {
    updateGateState();
    if (state.quest.voteUnlocked) openVotePanel();
    else addNotification("Parle aux 3 conseillers et stabilise les 3 zones avant le vote.", 3.1, "#ffc857");
  }
}



function isTextEntryTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable;
}

function processInputEvents(event, isDown) {
  if (isTextEntryTarget(event.target)) {
    if (!isDown) state.keysDown.delete(event.code);
    if (isDown && event.code === "Escape") {
      if (closeOverlayWithEscape()) event.preventDefault();
    }
    return;
  }
  if (isDown) state.keysDown.add(event.code);
  else state.keysDown.delete(event.code);
  if (!isDown) return;

  if (state.overlay === "tutorial") {
    handleTutorialInput(event);
    return;
  }

  if (event.code === "Escape") {
    if (closeOverlayWithEscape()) event.preventDefault();
    return;
  }

  if (event.code === "KeyP") {
    if (state.overlay === "pause") togglePause(false);
    else if (!state.overlay) togglePause(true);
    event.preventDefault();
    return;
  }

  if (state.mode !== "running") return;

  const now = performance.now() / 1000;
  if (event.code === "KeyE") {
    interactionAction();
    event.preventDefault();
  } else if (event.code === "KeyI") {
    if (state.overlay === "inventory") closeInventory();
    else if (!state.overlay) openInventory();
    event.preventDefault();
  } else if (event.code === "KeyG") {
    if (state.overlay === "grimoire") closeGrimoire();
    else if (!state.overlay) openGrimoire();
    event.preventDefault();
  } else if (event.code === "KeyJ") {
    if (state.overlay === "journal") closeQuestJournal();
    else if (!state.overlay) openQuestJournal();
    event.preventDefault();
  } else if (/^Digit[1-8]$/.test(event.code) && !state.overlay) {
    activateHotbarSlot(Number(event.code.replace("Digit", "")) - 1);
    event.preventDefault();
  } else if (event.code === "KeyF" && !state.overlay) {
    useSkill1(now);
    event.preventDefault();
  } else if (event.code === "KeyR" && !state.overlay) {
    useSkill2(now);
    event.preventDefault();
  }
}


function updateGateAndObjective() {
  updateGateState();
  updateHud();
  updateGuideText();
}

function tick(nowMs) {
  syncTouch?.();
  const dt = Math.min(0.033, (nowMs - state.lastTime) / 1000);
  state.lastTime = nowMs;

  if (state.mode === "running" && state.world && state.player) {
    if (!state.paused) {
      const now = nowMs / 1000;
      if (!state.overlay) {
        updatePlayer(dt, now);
        updateEnemies(dt, now);
        updateWalkers(dt);
        updateProjectiles(dt, now);
        updateFx(dt);
        updateLoot(dt);
      }
      regenResources(dt, now);
      updateGateAndObjective();
    }
    updateCamera();
    updateNotifications(dt);
    draw();
  } else {
    updateNotifications(dt);
    draw();
  }

  requestAnimationFrame(tick);
}

function openCharacterChange() {
  if (state.mode !== "running") return;
  state.overlay = "classChange";
  state.paused = true;
  DOM.pausePanel.classList.add("hidden");
  DOM.classPanel.classList.remove("hidden");
  DOM.startBtn.textContent = "Appliquer";
  updateClassAvatarSelectionUI();
}

function applyCharacterChange() {
  if (!state.player || !state.selectedClassId) return;
  state.selectedHeroId = state.selectedHeroId || HERO_PRESETS[0].id;
  const old = state.player;
  const cls = CLASS_DEFS[state.selectedClassId];
  const hero = HERO_PRESETS.find((h) => h.id === state.selectedHeroId) || HERO_PRESETS[0];
  const hpRatio = old.hp / Math.max(1, getEffectiveStats().maxHp);
  old.classId = cls.id;
  old.className = cls.name;
  old.heroId = hero.id;
  old.heroName = hero.label;
  old.heroColor = hero.color;
  old.baseSpeed = cls.speed;
  old.speed = cls.speed;
  old.attack = cls.baseAttack + Math.max(0, old.level - 1) * 2;
  old.defense = cls.baseDefense + Math.max(0, old.level - 1);
  old.maxHp = cls.baseHp + Math.max(0, old.level - 1) * (cls.id === "warrior" ? 16 : cls.id === "hunter" ? 12 : 10);
  old.maxMana = (cls.id === "mage" ? 130 : cls.id === "hunter" ? 90 : 70) + Math.max(0, old.level - 1) * (cls.id === "mage" ? 10 : 5);
  old.maxStamina = 100 + Math.max(0, old.level - 1) * (cls.id === "mage" ? 1 : 3);
  old.manaRegenRate = cls.id === "mage" ? 30 : 24;
  old.equipment = createEmptyEquipment();
  old.talents = createEmptyTalents(cls.id);
  old.talentPoints = Math.max(0, old.level - 1);
  old.skillLevels = { skill1: 1, skill2: 1 };
  old.unlockedSkills = { skill1: old.level >= 3, skill2: false };
  const stats = getEffectiveStats();
  old.hp = clamp(Math.round(stats.maxHp * hpRatio), 1, stats.maxHp);
  old.mana = Math.min(old.mana, stats.maxMana);
  old.stamina = Math.min(old.stamina, stats.maxStamina);
  DOM.classPanel.classList.add("hidden");
  DOM.startBtn.textContent = "Démarrer";
  DOM.startBtn.disabled = false;
  state.starting = false;
  state.paused = false;
  state.overlay = null;
  updateHud();
  renderInventory();
  renderGrimoire();
  renderHotbar();
  addNotification("Personnage et classe mis à jour.", 2.4, "#67f0c8");
}

function setupEvents() {
  window.addEventListener("resize", resizeCanvasToViewport);
  document.addEventListener("keydown", (event) => processInputEvents(event, true));
  document.addEventListener("keyup", (event) => processInputEvents(event, false));

  DOM.startBtn.addEventListener("click", (event) => {
    event.preventDefault();
    if (state.starting) return;
    if (state.mode === "class" && !state.readyToStart) {
      addNotification("Chargement du monde en cours. Le bouton s'activera dans un instant.", 2.2, "#ffc857");
      return;
    }
    state.selectedClassId = state.selectedClassId || Object.keys(CLASS_DEFS)[0] || "warrior";
    state.selectedHeroId = state.selectedHeroId || HERO_PRESETS[0].id;
    state.starting = true;
    DOM.startBtn.disabled = true;
    ensureMusicPlayback();
    playSfx("uiClick", 0.4);
    if (state.overlay === "classChange") applyCharacterChange();
    else if (!startGameAtScene("level_1")) {
      state.starting = false;
      updateClassAvatarSelectionUI();
    }
  });

  DOM.chatSend.addEventListener("click", sendChatMessage);
  DOM.chatInput.addEventListener("pointerdown", (event) => event.stopPropagation());
  DOM.chatInput.addEventListener("click", (event) => event.stopPropagation());
  DOM.chatInput.addEventListener("keydown", (event) => {
    event.stopPropagation();
    if (event.key === "Enter") {
      event.preventDefault();
      sendChatMessage();
    }
  });
  DOM.chatClose.addEventListener("click", closeChat);
  DOM.chatChoices?.addEventListener("click", (event) => {
    const questButton = event.target.closest("button[data-quest]");
    if (questButton) {
      acceptQuestFromNpc(questButton.dataset.quest);
      return;
    }
    const button = event.target.closest("button[data-choice]");
    if (!button) return;
    askGuidedNpcQuestion(button.dataset.choice);
  });
  DOM.questClose?.addEventListener("click", closeQuestJournal);
  DOM.hudLevel?.addEventListener("click", (event) => {
    if (!event.target.closest("[data-open-talents]")) return;
    event.preventDefault();
    openTalentGrimoire();
  });
  DOM.questTracker?.addEventListener("click", (event) => {
    if (!event.target.closest("[data-quest-tracker-toggle]")) return;
    state.ui.questTrackerMinimized = !state.ui.questTrackerMinimized;
    renderQuestTracker();
  });

  DOM.voteCancel.addEventListener("click", closeVotePanel);
  DOM.voteSubmit.addEventListener("click", submitVote);

  DOM.merchantClose.addEventListener("click", closeMerchant);
  DOM.buyPotion?.addEventListener("click", buyPotion);
  DOM.buyManaPotion?.addEventListener("click", buyManaPotion);
  DOM.merchantStock?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-buy-offer]");
    if (button) buyShopOffer(button.dataset.buyOffer);
  });
  DOM.merchantSellList?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-sell-index]");
    if (button) sellInventoryItem(Number(button.dataset.sellIndex));
  });
  DOM.merchantSellList?.addEventListener("dragover", (event) => { event.preventDefault(); DOM.merchantSellList.classList.add("drag-over"); });
  DOM.merchantSellList?.addEventListener("dragleave", () => DOM.merchantSellList.classList.remove("drag-over"));
  DOM.merchantSellList?.addEventListener("drop", (event) => {
    event.preventDefault();
    DOM.merchantSellList.classList.remove("drag-over");
    const index = Number(event.dataTransfer.getData("text/plain"));
    if (Number.isFinite(index)) sellInventoryItem(index);
  });
  DOM.inventoryClose.addEventListener("click", closeInventory);
  DOM.grimoireClose?.addEventListener("click", closeGrimoire);

  DOM.toggleAudio.addEventListener("click", () => {
    toggleMusicPlayback();
    playSfx("uiClick", 0.4);
  });

  DOM.musicPrev.addEventListener("click", () => {
    playPreviousMusic();
    playSfx("uiClick", 0.4);
  });

  DOM.musicNext.addEventListener("click", () => {
    playNextMusic(false);
    playSfx("uiClick", 0.4);
  });

  DOM.musicVolume.addEventListener("input", (event) => setMusicVolume(event.target.value));
  DOM.sfxVolume.addEventListener("input", (event) => setSfxVolume(event.target.value));
  DOM.changeCharacter.addEventListener("click", () => {
    playSfx("uiClick", 0.4);
    openCharacterChange();
  });

  DOM.guideButton.addEventListener("click", openGuide);
  DOM.guideClose.addEventListener("click", () => DOM.guidePanel.classList.add("hidden"));
  DOM.tutorialSkip?.addEventListener("click", () => {
    playSfx("uiClick", 0.35);
    finishTutorial();
  });
}

async function init() {
  resizeCanvasToViewport();
  setupEvents();
  syncTouch=installTouch(processInputEvents,state);syncTouch();
  document.getElementById("resume-action").onclick=()=>togglePause(false);
  repairStaticTextNodes();
  DOM.startBtn.textContent = "Chargement...";
  createClassSelectionUI();
  await Promise.all([preloadAssets(),loadScenarioData()]);
  state.readyToStart = true;
  DOM.startBtn.textContent = "Démarrer";
  updateClassAvatarSelectionUI();
  ensureMusicPlaylist();
  loadMusicTrack(0, false);
  primeMusicAutoplay();
  updateMusicUi();

  requestAnimationFrame(tick);
}

init();

window.actionRpgMode = {
  state,
  buildPromptContext(npc = state.chatNpc) {
    return buildNpcPromptContext(npc);
  },
  startAt(sceneId) {
    if (!state.selectedClassId) state.selectedClassId = "warrior";
    if (!state.selectedHeroId) state.selectedHeroId = HERO_PRESETS[0].id;
    if (state.mode === "class") startGameAtScene(sceneId || "level_1");
    else loadSceneById(sceneId || "level_1", true);
  }
};
