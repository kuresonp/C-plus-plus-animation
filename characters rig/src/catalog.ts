const groups = {
 Everyday:`Island Chief|cream|curl
Island Lady|olive|bun dress
Boy|yellow|tuft kid stripe
Girl|rose|tails kid dress
Dad|blue|short specs polo
Mom|coral|bob dress
Grandpa|olive|silver specs moustache vest
Grandma|purple|gray specs dress
Teenager|purple|tuft hood
Student|navy|tails tie
Baby Sister|peach|tails kid stripe
Little Brother|green|cap kid
Businessman|navy|short suit
Businesswoman|purple|bun suit specs
Tourist|aqua|sun polo
Surfer|coral|blond stripe
Cyclist|lime|helmet stripe
Skater|purple|cap hood
Gardener|green|sun apron
Bookworm|brown|bob specs vest`,
 Professions:`Doctor|white|short specs medic
Nurse|aqua|nurse dress cross
Chef|white|chef moustache scarf
Police Officer|navy|officer badge tie
Firefighter|red|helmet stripe badge
Builder|yellow|helmet vest
Pilot|navy|officer specs tie
Teacher|olive|bun specs vest
Scientist|white|silver specs medic
Farmer|blue|sun apron
Artist|cream|beret stripe
Mechanic|blue|cap moustache pocket
Sailor|white|sailor scarf
Captain|white|officer beard badge
Paramedic|green|short cross pocket
Surgeon|aqua|scrub medic
Barista|brown|bun apron
Baker|peach|chef apron
Mail Carrier|blue|cap badge
Detective|brown|brim tie
Judge|black|silver scarf
Lawyer|gray|bob suit
Professor|brown|silver specs suit
Reporter|red|short suit
Astronaut|white|space badge
Ranger|olive|brim badge
Lifeguard|red|blond cross
Plumber|blue|cap apron
Dentist|white|bun medic
Vet|green|tails medic
Waiter|black|short vest
Florist|rose|sun apron
Carpenter|brown|helmet apron
Engineer|orange|helmet specs vest
Security Guard|gray|officer moustache badge
Fisherman|yellow|beanie beard hood
Lumberjack|red|beanie beard stripe
Bus Driver|green|officer tie
Tailor|purple|silver specs vest
Photographer|black|beret specs pocket`,
 Adventure:`Viking|brown|viking beard fur
Pirate|red|pirate beard sash
Cowboy|brown|brim moustache scarf
Cowgirl|blue|brim scarf
Explorer|olive|sun pocket
Adventurer|green|tuft sash
Knight|gray|helmet badge
Samurai|red|bun sash
Archer|green|blond hood
Ninja|black|scrub scarf
Mountaineer|orange|beanie hood
Diver|blue|space stripe
Treasure Hunter|cream|brim beard sash
Sea Captain|navy|officer beard scarf
Viking Queen|blue|viking dress fur`,
 Fantasy:`Wizard|purple|wizard beard sash
Witch|black|wizard dress
King|red|crown beard fur
Queen|purple|crown dress fur
Prince|blue|crown sash
Princess|rose|crown dress
Elf|green|wizard kid scarf
Bard|coral|beret vest
Sorcerer|navy|wizard moustache scarf
Fairy|aqua|tails dress
Royal Guard|red|helmet sash
Potion Maker|olive|gray apron specs
Druid|green|silver beard fur
Jester|yellow|tuft scarf stripe
Merchant|brown|beret beard vest`,
 'Sports & arts':`Soccer Player|green|tuft stripe
Basketball Star|orange|curl stripe
Coach|blue|cap moustache stripe
Tennis Player|white|cap polo
Baseball Player|red|cap stripe
Referee|black|short stripe
Ballerina|rose|bun dress
Rock Star|black|tuft sash
Jazz Musician|purple|brim specs suit
Dancer|coral|tails dress
Pianist|black|silver suit`}
const colors:Record<string,string>={cream:'ffe4b5',olive:'968750',yellow:'ffc045',rose:'ed85aa',blue:'478aca',coral:'fa845e',purple:'9267d8',navy:'34405a',peach:'ffb790',green:'449975',aqua:'56bcbd',lime:'a6cf59',brown:'a26542',white:'fffdf6',red:'d74839',black:'393342',gray:'98a3b2',orange:'f29834'}
const list=Object.entries(groups).flatMap(([group,items])=>items.split('\n').map(row=>{const [name,color,style]=row.split('|');return {group,name,color:'#'+colors[color],style}}))
const first=[0,1,20,21,60,2,3,22,23,61,24,75]
export const people=[...first.map(i=>list[i]),...list.filter((_,i)=>!first.includes(i))].map((p,id)=>({...p,id}))
export type Person=typeof people[number]
export const categories=['All characters',...Object.keys(groups)]