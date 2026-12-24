const $ = id => document.getElementById(id);
export const hud = {
  prompt: show => { $('prompt').hidden = !show; },
  open(npc) { $('name').textContent = npc.name; $('line').textContent = npc.line; $('dialogue').hidden = false; },
  close() { $('dialogue').hidden = true; }
};
