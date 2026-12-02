/* Production web: how every item is made, smelted, dropped or found. Uses the shared zoom engine (window.MC). */
(function(){
function start(){
const{Zoomer,floaters,IMG,RM,$,potion}=window.MC;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

/* ---------- layout: clusters of item ids on a grid ([column, row, rows...], '.' leaves a gap) ---------- */
const CLUSTERS=[
 ['Mobs and their drops',0,0,['cow leather beef cooked_beef','. milk_bucket','pig porkchop cooked_porkchop','sheep white_wool mutton cooked_mutton','chicken feather raw_chicken cooked_chicken','. egg','zombie rotten_flesh','skeleton bone bone_meal','. arrow bow','creeper gunpowder tnt','spider string spider_eye fermented_spider_eye','enderman ender_pearl ender_eye','slime slime_ball slime_block','squid ink_sac','witch','iron_golem poppy','guardian prismarine_shard prismarine','. prismarine_crystals sea_lantern','bee_nest honeycomb honey_bottle','zombified_piglin gold_nugget','ghast ghast_tear']],
 ['Wood',5,0,['oak_sapling oak_log oak_planks stick crafting_table chest','oak_leaves apple charcoal torch bowl oak_boat','wooden_pickaxe wooden_axe wooden_sword wooden_shovel wooden_hoe ladder','oak_door oak_sign oak_trapdoor bookshelf book writable_book','. sugar_cane paper map item_frame painting']],
 ['Farming and food',5,6,['grass_block wheat_seeds wheat bread hay_block cake','pumpkin pumpkin_seeds pumpkin_pie carved_pumpkin jack_o_lantern cookie','melon melon_slice melon_seeds glistering_melon_slice cocoa_beans sugar','carrot golden_carrot potato baked_potato beetroot beetroot_soup','brown_mushroom red_mushroom mushroom_stew golden_apple']],
 ['Sand, gravel and clay',5,12,['sand glass glass_bottle glass_pane sandstone','amethyst_shard tinted_glass spyglass','gravel flint flint_and_steel','clay clay_ball brick bricks flower_pot','snow snowball','water_bucket lava_bucket obsidian enchanting_table enchanted_book','','leather_helmet leather_chestplate leather_leggings leather_boots']],
 ['Stone and ores',12,0,['stone cobblestone furnace smooth_stone stone_bricks stonecutter','stone_pickaxe stone_axe stone_sword stone_shovel stone_hoe lever','','coal_ore coal coal_block fire_charge campfire','','iron_ore raw_iron iron_ingot iron_block anvil iron_nugget','. iron_pickaxe iron_axe iron_sword iron_shovel iron_hoe','. iron_helmet iron_chestplate iron_leggings iron_boots lantern','. bucket shears minecart compass cauldron iron_door','. hopper rail smithing_table','','gold_ore raw_gold gold_ingot gold_block clock powered_rail','. golden_pickaxe golden_axe golden_sword golden_shovel golden_hoe','. golden_helmet golden_chestplate golden_leggings golden_boots','','diamond_ore diamond diamond_block jukebox','. diamond_pickaxe diamond_axe diamond_sword diamond_shovel diamond_hoe','. diamond_helmet diamond_chestplate diamond_leggings diamond_boots','lapis_ore lapis_lazuli lapis_block','emerald_ore emerald emerald_block','copper_ore raw_copper copper_ingot copper_block']],
 ['Redstone',20,0,['redstone_ore redstone redstone_block redstone_torch repeater comparator','piston sticky_piston observer dispenser dropper note_block','redstone_lamp target daylight_detector tripwire_hook detector_rail activator_rail','tnt_minecart chest_minecart furnace_minecart hopper_minecart']],
 ['The Nether',20,5,['netherrack nether_brick nether_bricks magma_block','nether_quartz_ore quartz quartz_block','glowstone glowstone_dust','soul_sand nether_wart','blaze blaze_rod blaze_powder magma_cream','wither_skeleton wither nether_star beacon','ancient_debris netherite_scrap netherite_ingot netherite_block','netherite_upgrade_smithing_template netherite_pickaxe netherite_axe netherite_sword','. netherite_helmet netherite_chestplate netherite_leggings netherite_boots']],
 ['Fishing and extras',20,15,['fishing_rod cod cooked_cod salmon cooked_salmon','carrot_on_a_stick saddle lead name_tag armor_stand','firework_rocket firework_star']],
 ['Brewing',27,0,['brewing_stand water_bottle awkward_potion','potion_of_healing potion_of_swiftness potion_of_fire_resistance potion_of_strength','potion_of_night_vision potion_of_weakness splash_potion_of_healing']],
 ['The End',27,4,['end_stone chorus_fruit popped_chorus_fruit purpur_block','elytra end_crystal']],
 ['Workstations',27,7,['blast_furnace smoker loom cartography_table','fletching_table composter barrel lectern','grindstone bell']],
 ['Dyes',27,11,['dandelion yellow_dye red_dye white_dye','black_dye cactus green_dye brown_dye','cornflower blue_dye']],
];

/* ---------- how each item is obtained ----------
   m = manufactured with (crafting), c = created with (smelting, brewing, smithing, mixing),
   d = obtained by drop, f = produced by / found by, u = used to obtain (tool or container)
   "a*3" = three of a, "a/b" = a or b */
const R={
 leather:'d:cow',beef:'d:cow',cooked_beef:'c:beef,furnace',milk_bucket:'f:cow|u:bucket',
 porkchop:'d:pig',cooked_porkchop:'c:porkchop,furnace',white_wool:'d:sheep|u:shears',mutton:'d:sheep',cooked_mutton:'c:mutton,furnace',
 feather:'d:chicken',raw_chicken:'d:chicken',cooked_chicken:'c:raw_chicken,furnace',egg:'f:chicken',rotten_flesh:'d:zombie',
 bone:'d:skeleton',bone_meal:'m:bone',arrow:'m:flint,stick,feather|d:skeleton',bow:'m:stick*3,string*3|d:skeleton',
 gunpowder:'d:creeper,ghast,witch',tnt:'m:gunpowder*5,sand*4',string:'d:spider',spider_eye:'d:spider,witch',fermented_spider_eye:'m:spider_eye,brown_mushroom,sugar',
 ender_pearl:'d:enderman',ender_eye:'m:ender_pearl,blaze_powder',slime_ball:'d:slime',slime_block:'m:slime_ball*9',ink_sac:'d:squid',
 iron_golem:'m:iron_block*4,carved_pumpkin',poppy:'d:iron_golem|f:grass_block',prismarine_shard:'d:guardian',prismarine_crystals:'d:guardian',
 prismarine:'m:prismarine_shard*4',sea_lantern:'m:prismarine_shard*4,prismarine_crystals*5',honeycomb:'f:bee_nest|u:shears',honey_bottle:'f:bee_nest|u:glass_bottle',
 gold_nugget:'d:zombified_piglin|m:gold_ingot',ghast_tear:'d:ghast',
 oak_sapling:'f:oak_leaves',oak_log:'f:oak_sapling',oak_leaves:'u:shears',oak_planks:'m:oak_log',stick:'m:oak_planks*2',crafting_table:'m:oak_planks*4',chest:'m:oak_planks*8',
 apple:'f:oak_leaves',charcoal:'c:oak_log,furnace',torch:'m:coal/charcoal,stick',bowl:'m:oak_planks*3',oak_boat:'m:oak_planks*5',ladder:'m:stick*7',
 oak_door:'m:oak_planks*6',oak_sign:'m:oak_planks*6,stick',oak_trapdoor:'m:oak_planks*6',bookshelf:'m:oak_planks*6,book*3',book:'m:paper*3,leather',writable_book:'m:book,ink_sac,feather',
 paper:'m:sugar_cane*3',map:'m:paper*8,compass',item_frame:'m:stick*8,leather',painting:'m:stick*8,white_wool',
 wheat_seeds:'f:grass_block,wheat',wheat:'f:wheat_seeds',bread:'m:wheat*3',hay_block:'m:wheat*9',cake:'m:milk_bucket*3,sugar*2,egg,wheat*3',
 pumpkin:'f:pumpkin_seeds',pumpkin_seeds:'m:pumpkin',pumpkin_pie:'m:pumpkin,sugar,egg',carved_pumpkin:'f:pumpkin|u:shears',jack_o_lantern:'m:carved_pumpkin,torch',cookie:'m:wheat*2,cocoa_beans',
 melon:'f:melon_seeds',melon_slice:'f:melon',melon_seeds:'m:melon_slice',glistering_melon_slice:'m:melon_slice,gold_nugget*8',sugar:'m:sugar_cane|d:witch',
 golden_carrot:'m:carrot,gold_nugget*8',baked_potato:'c:potato,furnace',beetroot_soup:'m:beetroot*6,bowl',mushroom_stew:'m:brown_mushroom,red_mushroom,bowl',golden_apple:'m:apple,gold_ingot*8',
 glass:'c:sand,furnace',glass_bottle:'m:glass*3|d:witch',glass_pane:'m:glass*6',sandstone:'m:sand*4',tinted_glass:'m:glass,amethyst_shard*4',spyglass:'m:amethyst_shard,copper_ingot*2',
 flint:'f:gravel',flint_and_steel:'m:iron_ingot,flint',clay_ball:'f:clay',brick:'c:clay_ball,furnace',bricks:'m:brick*4',flower_pot:'m:brick*3',snowball:'f:snow|u:wooden_shovel',
 water_bucket:'u:bucket',lava_bucket:'u:bucket',obsidian:'c:water_bucket,lava_bucket|u:diamond_pickaxe',enchanting_table:'m:book,diamond*2,obsidian*4',enchanted_book:'c:book,enchanting_table',
 stone:'c:cobblestone,furnace',cobblestone:'f:stone|u:wooden_pickaxe',furnace:'m:cobblestone*8',smooth_stone:'c:stone,furnace',stone_bricks:'m:stone*4',stonecutter:'m:stone*3,iron_ingot',lever:'m:cobblestone,stick',
 coal:'f:coal_ore|u:wooden_pickaxe',coal_block:'m:coal*9',fire_charge:'m:blaze_powder,coal/charcoal,gunpowder',campfire:'m:stick*3,coal/charcoal,oak_log*3',
 raw_iron:'f:iron_ore|u:stone_pickaxe',iron_ingot:'c:raw_iron,furnace|d:iron_golem',iron_block:'m:iron_ingot*9',anvil:'m:iron_block*3,iron_ingot*4',iron_nugget:'m:iron_ingot',
 lantern:'m:iron_nugget*8,torch',bucket:'m:iron_ingot*3',shears:'m:iron_ingot*2',minecart:'m:iron_ingot*5',compass:'m:iron_ingot*4,redstone',cauldron:'m:iron_ingot*7',iron_door:'m:iron_ingot*6',
 hopper:'m:iron_ingot*5,chest',rail:'m:iron_ingot*6,stick',smithing_table:'m:iron_ingot*2,oak_planks*4',
 raw_gold:'f:gold_ore|u:iron_pickaxe',gold_ingot:'c:raw_gold,furnace|m:gold_nugget*9',gold_block:'m:gold_ingot*9',clock:'m:gold_ingot*4,redstone',powered_rail:'m:gold_ingot*6,stick,redstone',
 diamond:'f:diamond_ore|u:iron_pickaxe',diamond_block:'m:diamond*9',jukebox:'m:oak_planks*8,diamond',
 lapis_lazuli:'f:lapis_ore|u:stone_pickaxe',lapis_block:'m:lapis_lazuli*9',emerald:'f:emerald_ore|u:iron_pickaxe',emerald_block:'m:emerald*9',
 raw_copper:'f:copper_ore|u:stone_pickaxe',copper_ingot:'c:raw_copper,furnace',copper_block:'m:copper_ingot*9',
 redstone:'f:redstone_ore|d:witch|u:iron_pickaxe',redstone_block:'m:redstone*9',redstone_torch:'m:redstone,stick',repeater:'m:redstone_torch*2,redstone,stone*3',
 comparator:'m:redstone_torch*3,quartz,stone*3',piston:'m:oak_planks*3,cobblestone*4,iron_ingot,redstone',sticky_piston:'m:piston,slime_ball',observer:'m:cobblestone*6,redstone*2,quartz',
 dispenser:'m:cobblestone*7,bow,redstone',dropper:'m:cobblestone*7,redstone',note_block:'m:oak_planks*8,redstone',redstone_lamp:'m:redstone*4,glowstone',target:'m:redstone*4,hay_block',
 daylight_detector:'m:glass*3,quartz*3,oak_planks*3',tripwire_hook:'m:iron_ingot,stick,oak_planks',detector_rail:'m:iron_ingot*6,stone*2,redstone',activator_rail:'m:iron_ingot*6,stick*2,redstone_torch',
 tnt_minecart:'m:tnt,minecart',chest_minecart:'m:chest,minecart',furnace_minecart:'m:furnace,minecart',hopper_minecart:'m:hopper,minecart',
 nether_brick:'c:netherrack,furnace',nether_bricks:'m:nether_brick*4',magma_block:'m:magma_cream*4',quartz:'f:nether_quartz_ore|u:wooden_pickaxe',quartz_block:'m:quartz*4',
 glowstone:'m:glowstone_dust*4',glowstone_dust:'f:glowstone|d:witch',nether_wart:'f:soul_sand',blaze_rod:'d:blaze',blaze_powder:'m:blaze_rod',magma_cream:'m:blaze_powder,slime_ball',
 wither:'m:soul_sand*4|d:wither_skeleton',nether_star:'d:wither',beacon:'m:nether_star,obsidian*3,glass*5',
 netherite_scrap:'c:ancient_debris,furnace|u:diamond_pickaxe',netherite_ingot:'m:netherite_scrap*4,gold_ingot*4',netherite_block:'m:netherite_ingot*9',
 netherite_upgrade_smithing_template:'m:netherite_upgrade_smithing_template,diamond*7,netherrack',
 fishing_rod:'m:stick*3,string*2',cod:'u:fishing_rod',cooked_cod:'c:cod,furnace',salmon:'u:fishing_rod',cooked_salmon:'c:salmon,furnace',
 carrot_on_a_stick:'m:fishing_rod,carrot',lead:'m:string*4,slime_ball',armor_stand:'m:stick*6,smooth_stone',firework_rocket:'m:paper,gunpowder',firework_star:'m:gunpowder,red_dye',
 brewing_stand:'m:blaze_rod,cobblestone*3',water_bottle:'u:glass_bottle',awkward_potion:'c:water_bottle,nether_wart,brewing_stand',
 potion_of_healing:'c:awkward_potion,glistering_melon_slice,brewing_stand',potion_of_swiftness:'c:awkward_potion,sugar,brewing_stand',potion_of_fire_resistance:'c:awkward_potion,magma_cream,brewing_stand',
 potion_of_strength:'c:awkward_potion,blaze_powder,brewing_stand',potion_of_night_vision:'c:awkward_potion,golden_carrot,brewing_stand',potion_of_weakness:'c:water_bottle,fermented_spider_eye,brewing_stand',
 splash_potion_of_healing:'c:potion_of_healing,gunpowder,brewing_stand',
 chorus_fruit:'f:end_stone',popped_chorus_fruit:'c:chorus_fruit,furnace',purpur_block:'m:popped_chorus_fruit*4',elytra:'f:purpur_block',end_crystal:'m:glass*7,ender_eye,ghast_tear',
 blast_furnace:'m:furnace,iron_ingot*5,smooth_stone*3',smoker:'m:furnace,oak_log*4',loom:'m:string*2,oak_planks*2',cartography_table:'m:paper*2,oak_planks*4',
 fletching_table:'m:flint*2,oak_planks*4',composter:'m:oak_planks*7',barrel:'m:oak_planks*6',lectern:'m:oak_planks*4,bookshelf',grindstone:'m:stick*2,stone,oak_planks*2',
 yellow_dye:'m:dandelion',red_dye:'m:poppy/beetroot',white_dye:'m:bone_meal',black_dye:'m:ink_sac',green_dye:'c:cactus,furnace',brown_dye:'m:cocoa_beans',blue_dye:'m:lapis_lazuli/cornflower',
};
// tools and armor follow the same pattern for every material
const TOOL={pickaxe:[3,2],axe:[3,2],sword:[2,1],shovel:[1,2],hoe:[2,2]},ARM={helmet:5,chestplate:8,leggings:7,boots:4};
[['wooden','oak_planks'],['stone','cobblestone'],['iron','iron_ingot'],['golden','gold_ingot'],['diamond','diamond']].forEach(([p,m])=>{
  for(const[t,[a,s]]of Object.entries(TOOL))R[p+'_'+t]=`m:${m}*${a},stick*${s}`;
  if(p!=='wooden'&&p!=='stone')for(const[t,a]of Object.entries(ARM))R[p+'_'+t]=`m:${m}*${a}`});
for(const[t,a]of Object.entries(ARM)){R['leather_'+t]=`m:leather*${a}`;R['netherite_'+t]=`c:diamond_${t},netherite_ingot,netherite_upgrade_smithing_template,smithing_table`}
['pickaxe','axe','sword'].forEach(t=>R['netherite_'+t]=`c:diamond_${t},netherite_ingot,netherite_upgrade_smithing_template,smithing_table`);

// where raw materials come from
const WHERE={mycelium:'Mushroom fields',mooshroom:'Mushroom fields',cave_spider:'Abandoned mineshafts',ender_dragon:'The End',end_portal_frame:'Strongholds',lily_pad:'Swamps',fern:'Taiga and jungles',vine:'Jungles and swamps',cobweb:'Mineshafts and woodland mansions',dirt:'Almost everywhere',magma_cube:'Nether fortresses and basalt deltas',villager:'Villages',oak_log:'Forests',spruce_log:'Taiga',birch_log:'Birch forests',jungle_log:'Jungles',chainmail_chestplate:'Trading with armorers',water:'Oceans, rivers and lakes',dragon_egg:'On the exit portal after the dragon fight',cow:'Grassy biomes',pig:'Grassy biomes',sheep:'Grassy biomes',chicken:'Grassy biomes',zombie:'Darkness, anywhere',skeleton:'Darkness, anywhere',creeper:'Darkness, anywhere',spider:'Darkness, anywhere',
 enderman:'Darkness in every dimension, lots in the End',slime:'Swamps at night and slime chunks below Y 40',squid:'Rivers and oceans',witch:'Swamp huts and darkness',guardian:'Ocean monuments',bee_nest:'Birch, plains and meadow trees',
 zombified_piglin:'Nether wastes',ghast:'Nether wastes and soul sand valleys',blaze:'Nether fortresses',wither_skeleton:'Nether fortresses',grass_block:'Almost every overworld biome',
 cocoa_beans:'Jungle trees',carrot:'Village farms and zombie drops',potato:'Village farms and zombie drops',beetroot:'Village farms',brown_mushroom:'Dark places and swamps',red_mushroom:'Dark places and swamps',
 sugar_cane:'Next to water',sand:'Deserts and beaches',gravel:'Underground and river beds',clay:'Under shallow water',snow:'Snowy biomes',amethyst_shard:'Amethyst geodes underground',
 coal_ore:'Mountains and underground, best at Y 95',iron_ore:'Underground, best at Y 16 and Y 232',gold_ore:'Underground, best at Y -16; badlands up high',diamond_ore:'Deep underground, best at Y -59',
 lapis_ore:'Underground, best at Y 0',emerald_ore:'Mountains, best at Y 232',copper_ore:'Underground, best at Y 48',redstone_ore:'Deep underground, best at Y -59',
 netherrack:'Everywhere in the Nether',nether_quartz_ore:'Everywhere in the Nether',soul_sand:'Soul sand valleys and fortresses',ancient_debris:'The Nether, best at Y 15',
 end_stone:'The End',saddle:'Chests, fishing and trading',name_tag:'Chests, fishing and trading',bell:'Villages',dandelion:'Grassy biomes',cornflower:'Plains, meadows and flower forests',cactus:'Deserts and badlands',
 stone:'Everywhere underground',glowstone:'Hanging from the Nether ceiling',netherite_upgrade_smithing_template:'Bastion remnants',elytra:'End city ships',oak_sapling:'Drops from oak leaves'};
const MOBS=new Set(['cave_spider','mooshroom','magma_cube','villager','cow','pig','sheep','chicken','zombie','skeleton','creeper','spider','enderman','slime','squid','witch','iron_golem','guardian','zombified_piglin','ghast','blaze','wither_skeleton','wither']);
const ALIAS={mycelium:'block_mycelium_side',ender_dragon:'block_dragon_egg',stone_stairs:'block_cobblestone',stone_slab:'block_smooth_stone',oak_stairs:'block_oak_planks',oak_fence:'block_oak_planks',oak_pressure_plate:'block_oak_planks',stone_pressure_plate:'block_stone',spruce_log:'block_spruce_log',birch_log:'block_birch_log',jungle_log:'block_jungle_log',end_portal_frame:'block_end_portal_frame_top',raw_chicken:'item_chicken',grass_block:'block_grass_block_side',clock:'item_clock_00',compass:'item_compass_16',melon:'block_melon_side',pumpkin:'block_pumpkin_side',
 carved_pumpkin:'block_carved_pumpkin',jack_o_lantern:'block_jack_o_lantern',tnt:'block_tnt_side',cactus:'block_cactus_side',glass_pane:'block_glass',hay_block:'block_hay_block_side',
 jukebox:'block_jukebox_top',enchanting_table:'block_enchanting_table_top',anvil:'block_anvil_top',furnace:'block_furnace_front',crafting_table:'block_crafting_table_front',chest:'face_chest',
 piston:'block_piston_top',sticky_piston:'block_piston_top_sticky',observer:'block_observer_front',dispenser:'block_dispenser_front',dropper:'block_dropper_front',redstone_lamp:'block_redstone_lamp_on',
 target:'block_target_side',daylight_detector:'block_daylight_detector_top',magma_block:'block_magma',quartz_block:'block_quartz_block_side',ancient_debris:'block_ancient_debris_side',
 smithing_table:'block_smithing_table_front',blast_furnace:'block_blast_furnace_front',smoker:'block_smoker_front',loom:'block_loom_front',cartography_table:'block_cartography_table_side3',
 fletching_table:'block_fletching_table_front',composter:'block_composter_side',barrel:'block_barrel_side',lectern:'block_lectern_front',grindstone:'block_grindstone_side',stonecutter:'block_stonecutter_side',
 bee_nest:'block_bee_nest_front',oak_log:'block_oak_log',white_wool:'block_white_wool',stone_bricks:'block_stone_bricks',sugar_cane:'item_sugar_cane',snow:'block_snow'};
const POT={water_bottle:['potion','#385dc6'],awkward_potion:['potion','#385dc6'],potion_of_healing:['potion','#f82423'],potion_of_swiftness:['potion','#7cafc6'],potion_of_fire_resistance:['potion','#e49a3a'],
 potion_of_strength:['potion','#932423'],potion_of_night_vision:['potion','#1f1fa1'],potion_of_weakness:['potion','#484d48'],splash_potion_of_healing:['splash_potion','#f82423']};
const LABEL={tnt:'TNT',oak_sign:'Oak Sign',jack_o_lantern:"Jack o'Lantern",netherite_upgrade_smithing_template:'Netherite Upgrade Template',white_wool:'Wool',water_bottle:'Water Bottle',
 splash_potion_of_healing:'Splash Potion of Healing',lapis_lazuli:'Lapis Lazuli',nether_quartz_ore:'Nether Quartz Ore',quartz:'Nether Quartz',snow:'Snow Block',carrot_on_a_stick:'Carrot on a Stick'};
const cache={};
const TINT={fern:['block_fern','#59ae30'],vine:['block_vine','#59ae30'],lily_pad:['block_lily_pad','#208030'],water:['block_water_still','#3f76e4']};
function tinted(k,col){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(IMG[k],0,0,16,16,0,0,16,16);x.globalCompositeOperation='multiply';x.fillStyle=col;x.fillRect(0,0,16,16);x.globalCompositeOperation='destination-in';x.drawImage(IMG[k],0,0,16,16,0,0,16,16);return c.toDataURL()}
const leavesC=()=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(IMG.block_oak_leaves,0,0);x.globalCompositeOperation='multiply';x.fillStyle='#59ae30';x.fillRect(0,0,16,16);x.globalCompositeOperation='destination-in';x.drawImage(IMG.block_oak_leaves,0,0);return c};const leaves=()=>leavesC().toDataURL();
const FLAT=new Set(['cobweb','iron_bars','fern','vine','lily_pad','oak_fence','oak_pressure_plate','stone_pressure_plate','end_portal_frame','oak_sapling','torch','redstone_torch','lever','ladder','rail','powered_rail','detector_rail','activator_rail','tripwire_hook','dandelion','poppy','cornflower','brown_mushroom','red_mushroom','glass_pane','daylight_detector']);
const CUBE=new Set(['oak_leaves']);
const TOPS={mycelium:'block_mycelium_top',spruce_log:'block_spruce_log',grass_block:'grass_top',oak_log:'block_oak_log',hay_block:'block_hay_block_side',pumpkin:'block_pumpkin_side',carved_pumpkin:'block_pumpkin_side',jack_o_lantern:'block_pumpkin_side',melon:'block_melon_side',tnt:'block_tnt_side',crafting_table:'block_oak_planks',furnace:'block_smooth_stone',blast_furnace:'block_smooth_stone',smoker:'block_smooth_stone',dispenser:'block_cobblestone',dropper:'block_cobblestone',observer:'block_cobblestone',piston:'block_piston_top',sticky_piston:'block_piston_top_sticky',bookshelf:'block_oak_planks',jukebox:'block_jukebox_top',bee_nest:'block_bee_nest_front',quartz_block:'block_quartz_block_side',loom:'block_loom_top',cartography_table:'block_cartography_table_top',fletching_table:'block_fletching_table_top',barrel:'block_barrel_top',composter:'block_composter_top',lectern:'block_lectern_top',stonecutter:'block_stonecutter_top',enchanting_table:'block_enchanting_table_top'};
const loadImg=u=>{const i=new Image();i.src=u;return i};
function cube(id,u){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const side=id==='piston'||id==='sticky_piston'?IMG.block_piston_side:id==='grass_block'?IMG.block_grass_block_side:id==='enchanting_table'?IMG.block_obsidian:(IMG[ALIAS[id]]||IMG['block_'+id]||loadImg(u));
  let top=TOPS[id]==='grass_top'?(()=>{const t=document.createElement('canvas');t.width=t.height=16;const g=t.getContext('2d');g.drawImage(IMG.block_grass_block_top,0,0);g.globalCompositeOperation='multiply';g.fillStyle='#79c05a';g.fillRect(0,0,16,16);return t})():(IMG[TOPS[id]]||side);
  if(id==='oak_leaves')top=leavesC();
  const face=(img,m,shade)=>{x.setTransform(...m);x.drawImage(img,0,0,16,16);x.globalCompositeOperation='source-atop';x.fillStyle=`rgba(0,0,0,${shade})`;x.fillRect(0,0,16,16);x.globalCompositeOperation='source-over'};
  face(top,[1,.5,-1,.5,16,0],0);face(id==='oak_leaves'?top:side,[1,.5,0,1,0,8],.22);face(id==='oak_leaves'?top:side,[1,-.5,0,1,16,16],.4);
  return c.toDataURL()}
function TX(id){if(cache[id])return cache[id];let u;
  if(POT[id])u=potion(...POT[id]);else if(id==='oak_leaves')u=leaves();else if(TINT[id])u=tinted(...TINT[id]);
  else if(/^leather_(helmet|chestplate|leggings|boots)$/.test(id)){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d'),img=IMG['item_'+id];x.drawImage(img,0,0);x.globalCompositeOperation='multiply';x.fillStyle='#a06540';x.fillRect(0,0,16,16);x.globalCompositeOperation='destination-in';x.drawImage(img,0,0);x.globalCompositeOperation='source-over';if(IMG['item_'+id+'_overlay'])x.drawImage(IMG['item_'+id+'_overlay'],0,0);u=c.toDataURL()}
  else u=TEX[ALIAS[id]]||(MOBS.has(id)&&TEX['face_'+id])||TEX['item_'+id]||TEX['block_'+id]||TEX['block_'+id+'_side']||TEX['block_'+id+'_front'];
  const bk=ALIAS[id]||'block_'+id;
  if(!POT[id]&&(CUBE.has(id)||(u===TEX[bk]&&bk.startsWith('block_')&&!FLAT.has(id))))u=cube(id,u);
  return cache[id]=u}
const name=id=>LABEL[id]||id.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()).replace(/\bOf\b/g,'of').replace(/\bOn\b/g,'on').replace(/\bA\b/g,'a').replace(/\bAnd\b/g,'and');

/* ---------- build the graph ---------- */
const CW=46,CH=36,TS=28,X0=30,Y0=134;
const N={},ORDER=[];
CLUSTERS.forEach(([cl,gx,gy,rows])=>rows.forEach((r,ry)=>r.split(' ').forEach((id,rx)=>{if(!id||id==='.')return;
  if(N[id])throw new Error('duplicate '+id);N[id]={id,cl,x:X0+(gx+rx)*CW,y:Y0+(gy+ry)*CH,in:[],out:[]};ORDER.push(id)})));
const R2={brown_mushroom_block:'f:brown_mushroom',dragon_egg:'d:ender_dragon',spruce_planks:'m:spruce_log',birch_planks:'m:birch_log',jungle_planks:'m:jungle_log',
 stone_stairs:'m:cobblestone*6',stone_slab:'m:stone*3',oak_stairs:'m:oak_planks*6',oak_fence:'m:oak_planks*4,stick*2',oak_pressure_plate:'m:oak_planks*2',stone_pressure_plate:'m:stone*2',
 iron_bars:'m:iron_ingot*6',mossy_cobblestone:'m:cobblestone,vine',vine:'u:shears',fern:'u:shears',music_disc_cat:'d:creeper',dirt:'u:wooden_shovel',
 white_wool:'d:sheep|u:shears',light_blue_wool:'m:white_wool,light_blue_dye',orange_wool:'m:white_wool,orange_dye',yellow_wool:'m:white_wool,yellow_dye',red_wool:'m:white_wool,red_dye',
 green_wool:'m:white_wool,green_dye',cyan_wool:'m:white_wool,cyan_dye',purple_wool:'m:white_wool,purple_dye',lime_wool:'m:white_wool,lime_dye',blue_wool:'m:white_wool,blue_dye',
 magenta_wool:'m:white_wool,magenta_dye',pink_wool:'m:white_wool,pink_dye',lime_dye:'m:green_dye,white_dye',pink_dye:'m:red_dye,white_dye',magenta_dye:'m:purple_dye,pink_dye',
 purple_dye:'m:blue_dye,red_dye',light_blue_dye:'m:blue_dye,white_dye',orange_dye:'m:red_dye,yellow_dye',cyan_dye:'m:blue_dye,green_dye',potion:'c:awkward_potion,brewing_stand',
 sugar:'m:sugar_cane|d:witch',chest:'m:oak_planks*8'};
for(const[k,v]of Object.entries(R2))R[k]=R[k]&&!['white_wool','sugar','chest'].includes(k)?R[k]:v;
R.string+=',cave_spider';R.spider_eye+=',cave_spider';R.beef+=',mooshroom';R.leather+=',mooshroom';R.red_mushroom='f:mooshroom';R.magma_cream+='|d:magma_cube';
['ink_sac'].forEach(k=>R[k]='d:squid');
const EXTRA_CL='Also on the original chart';
for(const id of new Set([...WEBHOT.map(h=>h[3]).filter(Boolean),...Object.keys(R2),'mooshroom','cave_spider','magma_cube','ender_dragon']))
  if(!N[id]){N[id]={id,cl:EXTRA_CL,in:[],out:[]};ORDER.push(id)}
const E=[];
for(const[id,spec]of Object.entries(R)){if(!N[id])continue;
  spec.split('|').forEach(g=>{const[t,list]=g.split(':');list.split(',').forEach(part=>{const[ids,cnt]=part.split('*');const alts=ids.split('/');
    alts.forEach(a=>{if(!N[a]||a===id)return;const e={s:a,t:id,k:t,n:+cnt||1,alt:alts.length>1?alts.filter(b=>b!==a):null};E.push(e);N[id].in.push(e);N[a].out.push(e)})})})}
const COL={u:'#1c3fd9',c:'#8a1ec2',m:'#111',d:'#d01818',f:'#f2cf18'};
const ZC={...COL,m:'#e9e9e9'};
const host=$('#web'),IW=736,IH=460,HOT=WEBHOT;
const ON=HOT.map((h,i)=>i).filter(i=>HOT[i][3]);
const pct=(v,t)=>(v/t*100).toFixed(3)+'%';
// key entries on the picture: [type, x, y, w, h]
const KEYS=[['u',10,14,72,12],['c',10,30,72,12],['m',90,0,80,12],['d',90,15,80,12],['f',90,30,100,12]];
const CLS={m:1,u:2,c:3,d:4,f:5};
host.querySelector('.wstage').innerHTML=`<img class="wimg" src="${WEBIMG}" alt="The Minecraft Production Web chart" width="${IW}" height="${IH}"><canvas class="wglow" width="${IW*2}" height="${IH*2}"></canvas>
<div class="whots">${ON.map(i=>{const[x,y,s,id]=HOT[i];return `<button class="wspot" data-i="${i}" style="left:${pct(x-.5,IW)};top:${pct(y-.5,IH)};width:${pct(s+1,IW)};height:${pct(s+1,IH)}" aria-label="${name(id)}: zoom in"></button>`}).join('')}
${KEYS.map(([k,x,y,w,h])=>`<button class="wkeyb" data-type="${k}" style="left:${pct(x,IW)};top:${pct(y,IH)};width:${pct(w,IW)};height:${pct(h,IH)}" aria-label="Light up every ${k==='m'?'black':k==='u'?'blue':k==='c'?'purple':k==='d'?'red':'yellow'} line"></button>`).join('')}</div>`;
const img=host.querySelector('.wimg'),cvs=host.querySelector('.wglow'),gx=cvs.getContext('2d'),tip=host.querySelector('.wtip');

/* ---------- read the wires out of the picture: every line pixel, sorted by colour ---------- */
let MASK=null;
function readWires(){const c=document.createElement('canvas');c.width=IW;c.height=IH;const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,IW,IH).data;
  MASK=new Uint8Array(IW*IH);
  for(let y=42;y<IH;y++)for(let X=0;X<IW;X++){const p=(y*IW+X)*4,r=d[p],g=d[p+1],b=d[p+2];let k=0;
    if(r>g+45&&r>b+45)k=4;else if(r>110&&g>90&&r-b>45&&g-b>30)k=5;else if(b>r+25&&b>g+20)k=2;else if(r>g+18&&b>g+18)k=3;else if((r+g+b)/3<114)k=1;MASK[y*IW+X]=k}
  for(const[x0,y0,s]of HOT)for(let y=y0;y<=y0+s;y++)for(let X=x0;X<=x0+s;X++)if(y>=0&&y<IH&&X>=0&&X<IW)MASK[y*IW+X]=0}
// breadth-first walk along the wires starting at the edge of one or more tiles
function walk(list,max){const dist=new Int16Array(IW*IH).fill(-1),q=[],out=[];
  for(const i of list){const[x0,y0,s]=HOT[i];for(let y=y0-2;y<=y0+s+2;y++)for(let X=x0-2;X<=x0+s+2;X++){if(X<0||y<0||X>=IW||y>=IH)continue;const j=y*IW+X;if(MASK[j]&&dist[j]<0){dist[j]=0;q.push(j)}}}
  for(let h=0;h<q.length;h++){const j=q[h],dj=dist[j];out.push(j);if(dj>=max)continue;const X=j%IW,y=(j-X)/IW;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=X+dx,ny=y+dy;if(nx<0||ny<0||nx>=IW||ny>=IH)continue;const n=ny*IW+nx;if(MASK[n]&&dist[n]<0){dist[n]=dj+1;q.push(n)}}}
  return{out,dist}}
const GLOW={1:[255,246,150],2:[110,160,255],3:[215,120,255],4:[255,90,90],5:[255,236,80]};
let anim=null;
function play(px,mode){cancelAnimationFrame(anim);const t0=performance.now(),{out,dist}=px;const maxD=out.length?dist[out[out.length-1]]:0;
  const frame=t=>{const e=t-t0;gx.clearRect(0,0,cvs.width,cvs.height);const id=gx.createImageData(cvs.width,cvs.height),D=id.data,W2=IW*2;let alive=false;
    const front=mode==='intro'?e*.2:RM?1e9:e*.35;
    for(const j of out){const d=dist[j];if(d>front)continue;let a;
      if(mode==='intro'){a=1-(front-d)/70;if(a<=0)continue;alive=true}else{alive=true;a=.75+.25*Math.sin((d-e*.12)/5)}
      const c=GLOW[MASK[j]],X=j%IW,y=(j-X)/IW;for(let k=0;k<4;k++){const q=((y*2+(k>>1))*W2+X*2+(k&1))*4;D[q]=c[0];D[q+1]=c[1];D[q+2]=c[2];D[q+3]=255*Math.max(0,Math.min(1,a))}}
    gx.putImageData(id,0,0);if(mode==='intro'&&front>maxD+70){gx.clearRect(0,0,cvs.width,cvs.height);return}
    if(mode==='hold'&&e>2600){stop();return}if(alive||e<400)anim=requestAnimationFrame(frame)};
  anim=requestAnimationFrame(frame)}
function stop(){cancelAnimationFrame(anim);gx.clearRect(0,0,cvs.width,cvs.height)}
function byType(k){const out=[],dist=new Int16Array(IW*IH);for(let j=0;j<MASK.length;j++)if(MASK[j]===CLS[k]){out.push(j);dist[j]=(j%IW)>>3}return{out,dist}}
function ready(){readWires();if(!RM)play(walk(ON,900),'intro')}
if(img.complete&&img.naturalWidth)ready();else img.addEventListener('load',ready,{once:true});

/* ---------- hover: light up the item's wires and name it ---------- */
let cur=-1;
function hover(i){if(i===cur)return;cur=i;host.classList.toggle('lit',i>=0);$$('.wspot.on',host).forEach(b=>b.classList.remove('on'));if(i<0){tip.hidden=true;stop();return}
  const b=host.querySelector(`.wspot[data-i="${i}"]`);b.classList.add('on');const id=HOT[i][3],n=N[id];
  tip.innerHTML=`<b>${name(id)}</b><span>${n&&n.in.length?`made from ${new Set(n.in.map(e=>e.s)).size}`:'raw material'}${n?` · used in ${new Set(n.out.map(e=>e.t)).size}`:''}</span>`;
  const r=b.getBoundingClientRect(),hr=host.getBoundingClientRect();tip.hidden=false;tip.style.left=(r.left-hr.left+r.width/2)+'px';tip.style.top=(r.top-hr.top)+'px';
  if(MASK)play(walk([i],140),'hover')}
host.addEventListener('pointerover',e=>{const b=e.target.closest('.wspot');if(b)hover(+b.dataset.i)});
host.addEventListener('pointerout',e=>{const b=e.target.closest('.wspot');if(b&&!b.contains(e.relatedTarget))hover(-1)});
host.addEventListener('focusin',e=>{const b=e.target.closest('.wspot');if(b)hover(+b.dataset.i)});
host.addEventListener('focusout',()=>hover(-1));
host.addEventListener('click',e=>{const k=e.target.closest('.wkeyb');if(k&&MASK){hover(-1);host.classList.add('lit');play(byType(k.dataset.type),'hold');setTimeout(()=>host.classList.remove('lit'),2600)}});

/* ---------- search ---------- */
const inp=$('#wfind'),dl=$('#wlist');
const NAMES=[...new Set(ON.map(i=>HOT[i][3]))].sort((a,b)=>name(a).localeCompare(name(b)));
dl.innerHTML=NAMES.map(id=>`<option value="${name(id)}">`).join('');
inp.addEventListener('change',()=>{const v=inp.value.trim().toLowerCase();if(!v)return;const id=NAMES.find(i=>name(i).toLowerCase()===v)||NAMES.find(i=>name(i).toLowerCase().includes(v));if(!id)return;
  const hits=ON.filter(i=>HOT[i][3]===id),bs=hits.map(i=>host.querySelector(`.wspot[data-i="${i}"]`));
  bs[0].scrollIntoView({block:'center',inline:'center',behavior:RM?'auto':'smooth'});
  bs.forEach(b=>{b.classList.remove('ping');void b.offsetWidth;b.classList.add('ping')});if(MASK)play(walk(hits,140),'hold')});

/* ---------- zoom-in ---------- */
const VERB_IN={m:'Crafted from',c:'Created with',d:'Dropped by',f:'Found on / grows from',u:'Gathered using'};
const VERB_OUT={m:'Ingredient in',c:'Turned into',d:'Drops',f:'Produces',u:'Used to get'};
const HOWTO={c:{furnace:'Smelt it in a furnace',brewing_stand:'Brew it in a brewing stand',smithing_table:'Upgrade it at a smithing table',enchanting_table:'Enchant it at an enchanting table'}};
const onChart=id=>ON.find(i=>HOT[i][3]===id);
const slot=(id,o={})=>`<button class="wsl${onChart(id)===undefined?' off':''}" data-go="${id}" title="${name(id)}" style="--c:${o.c||'#555'}"><img src="${TX(id)}" alt="">${o.n>1?`<b>${o.n}</b>`:''}<span>${name(id)}${o.alt?` <small>or ${o.alt.map(name).join(' / ')}</small>`:''}</span></button>`;
function groups(list,side){const G={};list.forEach(e=>{(G[e.k]=G[e.k]||[]).push(e)});
  return['m','c','d','f','u'].filter(k=>G[k]).map(k=>{const seen=new Set();const items=G[k].filter(e=>{const o=side==='in'?e.s:e.t,key=o+(e.alt?'alt':'');if(seen.has(o)||(e.alt&&e.alt.some(a=>seen.has(a))))return false;seen.add(o);return true});
    return `<div class="wgrp"><h4><i style="background:${ZC[k]}"></i>${(side==='in'?VERB_IN:VERB_OUT)[k]}</h4><div class="wsls">${items.map(e=>slot(side==='in'?e.s:e.t,{c:ZC[k],n:side==='in'?e.n:0,alt:side==='in'?e.alt:null})).join('')}</div></div>`}).join('')}
function mini(id){const n=N[id],ins=[...new Map(n.in.map(e=>[e.s,e])).values()].slice(0,9),outs=[...new Map(n.out.map(e=>[e.t,e])).values()].slice(0,9);
  const w=520,h=Math.max(ins.length,outs.length,1)*46+20,cy=h/2,col=(arr,x)=>arr.map((e,i)=>({e,x,y:h/2+(i-(arr.length-1)/2)*46}));
  const L=col(ins,40),Rr=col(outs,w-40);
  const link=(a,b,k,i)=>`<path d="M${a.x} ${a.y}C${(a.x+b.x)/2} ${a.y} ${(a.x+b.x)/2} ${b.y} ${b.x} ${b.y}" stroke="${ZC[k]}" style="animation-delay:${i*60}ms"/>`;
  const ico=(nid,x,y,big)=>{const s=big?56:32;return `<g class="mi${big?' me':''}" data-go="${big?'':nid}"><rect x="${x-s/2-4}" y="${y-s/2-4}" width="${s+8}" height="${s+8}"/><image href="${TX(nid)}" x="${x-s/2}" y="${y-s/2}" width="${s}" height="${s}"><title>${name(nid)}</title></image></g>`};
  return `<svg class="wmini" viewBox="0 0 ${w} ${h}">${L.map((p,i)=>link({x:p.x+20,y:p.y},{x:w/2-34,y:cy},p.e.k,i)).join('')}${Rr.map((p,i)=>link({x:w/2+34,y:cy},{x:p.x-20,y:p.y},p.e.k,i+L.length)).join('')}
   ${L.map(p=>ico(p.e.s,p.x,p.y)).join('')}${Rr.map(p=>ico(p.e.t,p.x,p.y)).join('')}${ico(id,w/2,cy,true)}
   ${!ins.length?`<text x="40" y="${cy+5}" text-anchor="middle">raw</text>`:''}${!outs.length?`<text x="${w-40}" y="${cy+5}" text-anchor="middle">end</text>`:''}</svg>
   ${n.out.length>9?`<p class="small">Showing 9 of ${new Set(n.out.map(e=>e.t)).size} uses. All of them are listed below.</p>`:''}`}
// the full chain back to raw materials (tools and stations left out so the tree stays readable)
function chain(id,seen=new Set(),depth=0){const n=N[id];seen.add(id);
  const ins=[...new Map(n.in.filter(e=>e.k!=='u'&&!['furnace','brewing_stand','smithing_table','enchanting_table'].includes(e.s)&&!(e.alt&&e.alt.some(a=>n.in.find(x=>x.s===a)&&a<e.s))).map(e=>[e.s,e])).values()];
  if(!ins.length||depth>5)return '';
  return `<ul>${ins.map(e=>`<li><span class="wch">${slot(e.s,{c:ZC[e.k],n:e.n})}</span>${seen.has(e.s)?'':chain(e.s,new Set(seen),depth+1)}</li>`).join('')}</ul>`}
function station(n){const c=n.in.filter(e=>e.k==='c').map(e=>e.s).find(s=>HOWTO.c[s]);if(c)return HOWTO.c[c];
  if(n.in.some(e=>e.k==='m'))return 'Craft it at a crafting table'+(n.in.filter(e=>e.k==='m').reduce((a,e)=>a+(e.alt?0:e.n),0)<=4?' or in your inventory':'');
  if(n.in.some(e=>e.k==='d'))return 'Defeat the mob that drops it';if(n.in.some(e=>e.k==='f'||e.k==='u'))return 'Gather it in the world';return 'Found naturally in the world'}
const Z=Zoomer({poster:host,theme:'t-web',order:ON.map(String),key:c=>c.dataset.i,target:c=>c,cellFor:k=>host.querySelector(`.wspot[data-i="${k}"]`),
  before:()=>hover(-1),
  left:k=>{const id=HOT[+k][3],n=N[id],ni=new Set(n.in.map(e=>e.s)).size,no=new Set(n.out.map(e=>e.t)).size;
    return `${floaters('◆◇▪▫',12)}<div class="zbig" id="zbig"><img src="${TX(id)}" alt=""></div><h2 id="ztitle">${name(id)}</h2><div class="zmeta">${n.cl} · ${ni?`made from <b>${ni}</b>`:'<b>raw material</b>'} · used in <b>${no}</b></div>`},
  right:k=>{const id=HOT[+k][3],n=N[id],copies=ON.filter(i=>HOT[i][3]===id).length;
    return `<h3 class="zh">${name(id)} in the web${copies>1?` <small class="zsub">shown ${copies} times on the chart</small>`:''}</h3><div class="zgrid">
    <section class="zc zwide"><h3>Its place in the web <small>${station(n)}</small></h3>${mini(id)}<p class="small">Things on the left make it, things on the right are made with it. Tap any item to jump to it.</p></section>
    <section class="zc"><h3>How you get it</h3>${n.in.length?groups(n.in,'in'):''}${WHERE[id]?`<p><b>Found in:</b> ${WHERE[id]}</p>`:''}${!n.in.length&&!WHERE[id]?'<p>Found naturally in the world.</p>':''}</section>
    <section class="zc"><h3>What it's used for</h3>${n.out.length?groups(n.out,'out'):'<p>Nothing else on this web is made from it. It is an end product.</p>'}</section>
    ${n.in.some(e=>e.k!=='u')?`<section class="zc zwide"><h3>Full chain back to raw materials</h3><div class="wtree">${chain(id)}</div></section>`:''}</div>`},
  after:()=>{$$('#zpanel .wmini path').forEach(p=>{const l=p.getTotalLength();p.style.strokeDasharray=l;p.style.strokeDashoffset=RM?0:l})}});
$('#zoom').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b||!b.dataset.go)return;const i=onChart(b.dataset.go);if(i!==undefined){e.stopPropagation();Z.jump(String(i))}},true);
host.addEventListener('click',e=>{const g=e.target.closest('.wspot');if(g)Z.open(g)});
}
function home(){const e=document.getElementById('pv-web');if(!e)return;
  const{IMG}=window.MC;const ic=['crafting_table','iron_ingot','diamond_pickaxe','blaze_powder'].map(n=>TEX['item_'+n]||TEX['block_'+n+'_front']);
  e.innerHTML=ic.map(u=>`<span class="hi"><img src="${u}" alt=""></span>`).join('')}
function go(){if(document.getElementById('web')&&typeof WEBHOT!=='undefined')start();home()}
if(window.MC)go();else document.addEventListener('mcready',go,{once:true});
})();
