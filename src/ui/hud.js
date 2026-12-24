const $ = id => document.getElementById(id);
export const hud = {
  prompt: show => { $('prompt').hidden = !show; },
  stars: n => { $('stars').textContent = `${n}/5`; },
  open(npc, sheet, choose) {
    $('actions').replaceChildren(...(npc.actions || []).map(a => Object.assign(document.createElement('button'), { type: 'button', textContent: a.label, onclick: () => choose(a) })));
    const c = $('face').getContext('2d'); c.clearRect(0, 0, 24, 24); c.drawImage(sheet.getSourceImage(), ...(sheet.face || [2, sheet.headTop, 24, 24]), 0, 0, 24, 24); $('name').textContent = npc.name; $('line').textContent = npc.line; $('dialogue').hidden = false;
    $('actions').firstChild?.focus(); },
  close() { $('dialogue').hidden = true; }
};
