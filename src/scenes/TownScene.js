import Phaser from 'phaser';
import Player from '../entities/Player.js';
import Npc from '../entities/Npc.js';
import { BUILDINGS, NPCS } from '../config/town.js';
import { makeTextures } from '../art/textures.js';
import { twinkle, glow, snow } from '../systems/effects.js';
import { makePeople } from '../art/people.js';
import { applySheet } from '../art/sheet.js';
import Waddles from '../entities/Waddles.js';
import { makeWaddles } from '../art/waddles.js';
import { makeScenery } from '../art/scenery.js';
import { liven, lookAround, collectStar, townsfolk } from '../systems/ambience.js';
import { audio } from '../systems/audio.js';
import { hud } from '../ui/hud.js';

export default class TownScene extends Phaser.Scene {
  constructor() { super('town'); }
  preload() {
    this.load.image('props', 'assets/environment/props.png'); this.load.image('houses', 'assets/environment/houses.png');
    this.load.image('people', 'assets/characters/people.png');
    this.load.image('waddles-sheet', 'assets/characters/waddles.png');
    this.load.image('buildings', 'assets/environment/buildings.png');
    this.load.image('sheet', 'assets/environment/winter.png'); this.load.tilemapTiledJSON('town', 'assets/tilesets/town.json'); }
  create() {
    makeTextures(this); makeScenery(this); applySheet(this); makePeople(this); makeWaddles(this);
    for (const [k, [x0, y0, x1, y1]] of Object.entries({"yardtable": [161, 2, 205, 30], "haybale": [83, 3, 126, 40], "sacks": [130, 5, 157, 27], "cart": [4, 7, 41, 36], "flowerpot": [232, 31, 251, 57], "clothes": [4, 51, 72, 91], "woodpile": [77, 52, 126, 91], "pump": [132, 64, 158, 96], "logs": [97, 99, 125, 125], "arch2": [46, 131, 86, 177], "clock": [207, 131, 233, 190], "bunting": [164, 151, 205, 179], "parcels": [180, 193, 211, 223], "board": [214, 193, 252, 250], "sled": [42, 194, 78, 221], "skates": [82, 193, 101, 219], "rabbit": [45, 234, 62, 252], "fox": [97, 230, 128, 253], "squirrel": [71, 236, 90, 252], "garland": [2, 132, 43, 144]})) {
      const t = this.textures.createCanvas(k, x1 - x0, y1 - y0);
      t.context.drawImage(this.textures.get('props').getSourceImage(), x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0); t.refresh();
    }
    const NEW = ["yardtable", "haybale", "sacks", "cart", "flowerpot", "clothes", "woodpile", "pump", "logs", "arch2", "clock", "bunting", "parcels", "board", "sled", "skates", "rabbit", "fox", "squirrel", "garland"];
    this.stars = [];
    const map = this.make.tilemap({ key: 'town' }), tiles = map.addTilesetImage('town', 'tiles');
    map.createLayer('ground', tiles).setDepth(-1);
    const walls = map.createLayer('collision', tiles).setVisible(false);
    walls.setCollisionByExclusion([-1]);
    const edge = this.add.graphics().setDepth(-0.5).fillStyle(0xe8f6fc);
    map.getLayer('ground').data.forEach((row, y) => row.forEach((t, x) => {
      if (t.index !== 3) return;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (map.getLayer('ground').data[y + dy]?.[x + dx]?.index === 3) continue;
        for (let i = 1; i < 16; i += 4) { // ragged snow along each path edge
          const s = 2 + (x * 7 + y * 5 + i) % 3;
          edge.fillRect(x * 16 + (dx ? (dx > 0 ? 16 - s : 0) : i - 1), y * 16 + (dy ? (dy > 0 ? 16 - s : 0) : i - 1), dx ? s : 4, dy ? s : 4);
        }
      }
    }));

    this.npcs = []; let spawn, n = 0;
    for (const o of map.getObjectLayer('objects').objects) {
      const { x, y, type, name } = o;
      if (type === 'spawn') { spawn = o; continue; }
      const key = type === 'building' ? name : type === 'pine' ? ['pine', 'pine2', 'pine3'][(x + y) % 3] : type;
      const img = this.add.image(x, y, key).setOrigin(0.5, 1).setDepth(key === 'pond' ? 0 : y).setScale(key === 'tree' ? 2 : NEW.includes(key) ? 2 / 3 : 1);
      if (key === 'bunting' || key === 'garland') img.setDepth(9001);
      liven(this, img, key);
      if (type === 'building') {
        const b = BUILDINGS[name];
        if (b.npc) this.npcs.push(new Npc(this, x + 20, y + 6, b.npc, NPCS[b.npc]));
      }
      if (type === 'tree') {
        for (let i = 0; i < 26; i++) { const s = 3 + i * 0.7; twinkle(this, x + Math.round(Math.cos(i * 2.1) * s), y - 62 + i * 1.8, i, y + 1); }
        glow(this, x, y - 74);
      }
      if (type === 'lamp') glow(this, x, y - 32);
    }

    const [tx, ty] = NPCS.waddles.tile;
    this.npcs.push(new Waddles(this, tx * 16 + 8, (ty + 1) * 16, NPCS.waddles));

    const { widthInPixels: w, heightInPixels: h } = map;
    this.player = new Player(this, spawn.x, spawn.y);
    this.physics.world.setBounds(0, 0, w, h); this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, walls);
    this.physics.add.collider(this.player, this.npcs);

    const cam = this.cameras.main.setBounds(0, 0, w, h).startFollow(this.player, true, 0.12, 0.12);
    const zoom = () => cam.setZoom(Math.max(Math.round(Math.min(this.scale.width / 360, this.scale.height / 250)), this.scale.width / w, this.scale.height / h, 2));
    zoom(); this.scale.on('resize', zoom);
    this.add.rectangle(0, 0, w, h, 0x7b74c8, 0.22).setOrigin(0).setBlendMode('MULTIPLY').setDepth(8999);
    snow(this, w, h); lookAround(this, this.npcs); townsfolk(this);

    this.talking = false; this.near = null;
    const p0 = () => this.player;
    this.input.keyboard.on('keydown-E', e => {
      if (e.repeat) return;
      if (this.talking) this.closeDialogue();
      else if (this.near) { this.talking = true; this.near.talk(p0().x - this.near.x);
        hud.open(this.near.info, this.textures.get(this.near.texture.key), a => this.choose(a)); hud.prompt(false); audio.talk(); }
    });
    this.input.keyboard.on('keydown-ESC', () => this.closeDialogue());
  }
  choose({ game }) {
    this.closeDialogue();
    if (game) this.game.events.emit('launch-minigame', game);
  }
  closeDialogue() { if (this.talking) this.near?.play(this.near.texture.key); this.talking = false; hud.close(); }
  update() {
    this.player.update(this.talking);
    if (this.player.body.speed > 1) audio.step(this.time.now);
    collectStar(this);
    const p = this.player;
    const before = this.near;
    this.near = this.npcs.find(n => Phaser.Math.Distance.Between(p.x, p.y, n.x, n.y) < 30) || null;
    if (this.near !== before && !this.talking) this.near?.greet();
    hud.prompt(!!this.near && !this.talking);
  }
}
