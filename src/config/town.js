// offset: NPC position relative to the building's door
export const BUILDINGS = {
  workshop: { sign: 'WORKSHOP', wall: '#9c5b34', roof: '#b8323c', npc: 'elf' },
  hall:     { sign: 'EXHIBITION', wall: '#8892b8', roof: '#35507a', npc: 'curator' },
  shop:     { sign: 'GIFT SHOP', wall: '#d9a066', roof: '#2f7d55', npc: 'keeper' },
  arcade:   { sign: 'ARCADE', wall: '#5b4a8a', roof: '#c2477f', npc: 'host' },
  missions: { sign: 'MISSIONS', wall: '#7a5230', roof: '#3f6f4a', npc: 'santa' }
};
export const NPCS = {
  elf: { name: 'Workshop Elf', coat: '#2f9e54', hat: '#d0333f', hair: '#c8702c',
    line: "Welcome to the Workshop! Got something interesting you've been building? Bring it here!" },
  curator: { name: 'Exhibition Curator', coat: '#4b3a78', hat: '#2b2440', hair: '#d8d8e0',
    line: 'This is the Exhibition Hall, where the community shows off its projects. The displays are being prepared.' },
  santa: { name: "Santa's Assistant", coat: '#c62f3b', hat: '#c62f3b', hair: '#f2f2f2',
    line: 'Daily challenges and quests will be posted on the Mission Board. Check back soon!' },
  keeper: { name: 'Shopkeeper', coat: '#b9772f', hat: '#2f7d55', hair: '#5a3620',
    line: 'Welcome to the Gift Shop! Festive rewards are on their way to these shelves.' },
  host: { name: 'Arcade Host', coat: '#1f9bb0', hat: '#e0a020', hair: '#2a2030',
    line: 'Ready, player? The Arcade will host minigames. The machines are still warming up!' }
};
