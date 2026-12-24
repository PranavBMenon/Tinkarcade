import Phaser from 'phaser';
import Player from '../entities/Player.js';
import Npc from '../entities/Npc.js';
import { BUILDINGS, NPCS } from '../config/town.js';
import { makeTextures } from '../art/textures.js';
import { twinkle, glow, snow } from '../systems/effects.js';
import { hud } from '../ui/hud.js';

export default class TownScene extends Phaser.Scene {
  constructor() { super('town'); }
  preload() { this.load.tilemapTiledJSON('town', 'assets/tilesets/town.json'); }
  create() {
    makeTextures(this);
    const map = this.make.tilemap({ key: 'town' }), tiles = map.addTilesetImage('town', 'tiles');
    map.createLayer('ground', tiles).setDepth(-1);
    const walls = map.createLayer('collision', tiles).setVisible(false);
    walls.setCollisionByExclusion([-1]);

    this.npcs = []; let spawn, n = 0;
    for (const o of map.getObjectLayer('objects').objects) {
      const { x, y, type, name } = o;
      if (type === 'spawn') { spawn = o; continue; }
      const key = type === 'building' ? name : type;
      this.add.image(x, y, key).setOrigin(0.5, 1).setDepth(y);
      if (type === 'building') {
        for (let i = -42; i <= 42; i += 8) twinkle(this, x + i, y - 43 + (n % 2), n++, y + 1);
        const id = BUILDINGS[name].npc;
        this.npcs.push(new Npc(this, x + 20, y + 6, id, NPCS[id]));
      }
      if (type === 'tree') {
        for (let i = 0; i < 26; i++) { const s = 6 + i; twinkle(this, x + Math.round(Math.cos(i * 2.1) * s), y - 86 + i * 2.8, i, y + 1); }
        glow(this, x, y - 101);
      }
      if (type === 'lamp') glow(this, x, y - 32);
    }

    const { widthInPixels: w, heightInPixels: h } = map;
    this.player = new Player(this, spawn.x, spawn.y);
    this.physics.world.setBounds(0, 0, w, h); this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, walls);
    this.physics.add.collider(this.player, this.npcs);

    const cam = this.cameras.main.setBounds(0, 0, w, h).startFollow(this.player, true, 0.12, 0.12);
    const zoom = () => cam.setZoom(Math.max(Math.round(Math.min(this.scale.width / 420, this.scale.height / 320)), this.scale.width / w, this.scale.height / h, 2));
    zoom(); this.scale.on('resize', zoom);
    snow(this, w, h);

    this.talking = false; this.near = null;
    this.input.keyboard.on('keydown-E', e => {
      if (e.repeat) return;
      if (this.talking) this.closeDialogue();
      else if (this.near) { this.talking = true; hud.open(this.near.info); hud.prompt(false); }
    });
    this.input.keyboard.on('keydown-ESC', () => this.closeDialogue());
  }
  closeDialogue() { this.talking = false; hud.close(); }
  update() {
    this.player.update(this.talking);
    const p = this.player;
    this.near = this.npcs.find(n => Phaser.Math.Distance.Between(p.x, p.y, n.x, n.y) < 30) || null;
    hud.prompt(!!this.near && !this.talking);
  }
}
