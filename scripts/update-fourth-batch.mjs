// Maintained, documentary-verified Repentance stat subset. Imported descriptions stay intact.
import fs from 'node:fs';
const root=new URL('../',import.meta.url);
const items=JSON.parse(fs.readFileSync(new URL('src/data/items.json',root)));
const path=new URL('src/data/item-effects.json',root);
const effects=JSON.parse(fs.readFileSync(path));
const rows=[
 ['7','Blood of the Martyr',{Damage:1},'Blood_of_the_Martyr','Tear color and the Book of Belial / Devil card multiplier synergy are not simulated.'],
 ['14','Roid Rage',{Speed:.3,Range:2.5},'Boss_(Item_Pool)','Repentance values replace older Speed/Range/falling-speed effects. Spun transformation is not simulated.'],
 ['29',"Mom's Underwear",{Range:2.5},'Range','Repentance Range in tiles. Blue Fly spawns, Mom transformation and older falling-speed effects are not simulated.'],
 ['30',"Mom's Heels",{Range:2.5},'Range','Repentance Range in tiles. Contact damage, Mom transformation and older falling-speed effects are not simulated.'],
 ['31',"Mom's Lipstick",{Range:3.75},'Range','Repentance Range in tiles. Heart spawns, Mom transformation and older falling-speed effects are not simulated.'],
 ['71','Mini Mush',{Speed:.3,Range:2.5},'Range','Repentance modifiers replace older negative Range/falling-speed effects. Size, hitbox and Fun Guy transformation are not simulated.'],
 ['79','The Mark',{Damage:1,Speed:.2},'The_Mark','Black Heart health and Leviathan transformation are not simulated.'],
 ['80','The Pact',{Damage:.5,Tears:.7},'Item_Tags_devil','Black Hearts and Leviathan transformation are not simulated.'],
 ['101','The Halo',{Damage:.3,Tears:.2,Range:1.5,Speed:.3},'The_Halo','Repentance Range is +1.5 tiles. Health, healing, Seraphim and older falling-speed effects are not simulated.'],
 ['110',"Mom's Contacts",{Range:1.5},'Range','Repentance Range is +1.5 tiles. Petrifying tears, status chance and Mom transformation are not simulated.'],
 ['138','Stigmata',{Damage:.3},'Item','Health and healing are not simulated.'],
 ['176','Stem Cells',{'Shot Speed':.16},'Boss_(Item_Pool)','Health and healing are not simulated.'],
 ['189','SMB Super Fan',{Damage:.3,Tears:.2,Speed:.2,Range:2.5},'SMB_Super_Fan','Repentance Range is +2.5 tiles. Health, full healing and older falling-speed effects are not simulated.'],
 ['193','MEAT!',{Damage:.3},'Meat','Health and healing are not simulated.'],
 ['194','Magic 8 Ball',{'Shot Speed':.16},'Boss_(Item_Pool)','Random card generation and Planetarium chance are not simulated.'],
 ['197','Jesus Juice',{Damage:.5,Range:1.5},'Jesus_Juice','Repentance Range is +1.5 tiles; older falling-speed effects are not applied.'],
 ['253','Magic Scab',{Luck:1},'Boss_(Item_Pool)','Health and healing are not simulated.'],
 ['339','Safety Pin',{Range:2.5,'Shot Speed':.16},'Boss_(Item_Pool)','Repentance Range is +2.5 tiles. Black Heart health and older falling-speed effects are not simulated.'],
 ['342','Blue Cap',{Tears:.7,'Shot Speed':-.16},'Boss_Pool','Shot Speed penalty included. Health, healing and Fun Guy transformation are not simulated.'],
 ['355',"Mom's Pearls",{Range:2.5,Luck:1},'Range','Repentance Range is +2.5 tiles. Soul Heart health, Mom transformation and older falling-speed effects are not simulated.'],
 ['370','Mr. Dolly',{Tears:.7,Range:2.5},'Crane_Game_(Item_Pool)','Repentance Range is +2.5 tiles. Random Heart pickups, health and older falling-speed effects are not simulated.'],
 ['438','Binky',{Tears:.75},'Binky','Soul Heart health, size, hitbox and voice changes are not simulated.'],
 ['455',"Dad's Lost Coin",{Range:2.5},'Boss_(Item_Pool)','Repentance Range is +2.5 tiles. The dropped Lucky Penny is not collected automatically and gives no modeled Luck bonus. Older falling-speed effects are not applied.'],
 ['547','Divorce Papers',{Tears:.7},'Boss_(Item_Pool)','Bone Heart health and the spawned Mysterious Paper trinket are not simulated.'],
 ['659','Tropicamide',{Range:2.5},'Range','Range in tiles included; tear size and attack-specific reach/DPS are not simulated.'],
];
for(const [id,name] of rows) if(!items.some(item=>item.id===id&&item.name===name)) throw Error(`Catalog mismatch: ${id} ${name}`);
for(const [id,,modifiers,page,note] of rows) effects[id]={modifiers,note:`${note} Regular Damage modifiers use the square-root formula; internal Tears uses the regular cap.`,verification:{edition:'Repentance',checked:'2026-11-02',source:`https://bindingofisaacrebirth.wiki.gg/wiki/${page}`,method:'Imported descriptions cross-checked against indexed wiki Effects or named table rows and Repentance edition markers. Documentary verification, not in-game measurements.'}};
fs.writeFileSync(path,JSON.stringify(effects,null,2)+'\n');
console.log(`Updated ${rows.length} item rules; ${Object.keys(effects).length} total registry entries.`);
