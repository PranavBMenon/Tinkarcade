// Minigame launcher. NPC actions emit `launch-minigame` with an id registered here.
import { mountJingleFlight } from './jingle-flight/game.js';
import { audio } from '../systems/audio.js';

const GAMES = {
  'jingle-flight': { mount: mountJingleFlight, assetBase: 'assets/games/jingle-flight/' }
};

// Backend hook. TinkArcade has no auth, backend or leaderboard yet, so this is empty and
// the game reports "Score not submitted (demo mode)". Once they exist, add
// getPersonalBest, startRun and submitScore here (see server/jingle-flight/verify.js).
const services = {};

export function initMinigames(game) {
  let active = false;
  game.events.on('launch-minigame', id => {
    const entry = GAMES[id];
    if (!entry || active) return;
    active = true;
    const host = document.createElement('div');
    host.id = 'minigame';
    document.body.append(host);
    game.scene.pause('town');
    game.input.keyboard.enabled = false;
    audio.suspend(true); // town music would trigger the microphone controls
    entry.mount(host, {
      ...services,
      assetBase: entry.assetBase,
      onExit() {
        host.remove();
        game.scene.getScene('town').input.keyboard.resetKeys(); // no stuck walking
        game.input.keyboard.enabled = true;
        game.scene.resume('town');
        audio.suspend(false);
        active = false;
      }
    });
  });
}
