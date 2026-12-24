const $ = id => document.getElementById(id);
export const hud = {
  prompt: show => { $('prompt').hidden = !show; },
  stars: n => { $('stars').textContent = `${n}/5`; },
  open(npc, sheet) {
    const c = $('face').getContext('2d'); c.clearRect(0, 0, 24, 24); c.drawImage(sheet.getSourceImage(), 2, sheet.headTop, 24, 24, 0, 0, 24, 24); $('name').textContent = npc.name; $('line').textContent = npc.line; $('dialogue').hidden = false; },
  close() { $('dialogue').hidden = true; }
};
