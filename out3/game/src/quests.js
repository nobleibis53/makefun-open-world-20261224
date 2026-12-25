// quests.js — the mission loop: salvage a radio part at each island's landmark, repair its
// beacon tower (arrow-sequence minigame), light all five to call the rescue plane.
import { BEACON_COLORS, QUEST } from './config.js';
import { landmarkSpot } from './world.js';

export class Quests {
  constructor(world) {
    this.world = world;
    this.beacons = world.islands.map((isl, i) => {
      const spot = landmarkSpot(world, isl);
      // Beacon stands near the landmark but on the shoreward side.
      return {
        id: i,
        island: isl.id,
        name: `${isl.name} Beacon`,
        x: isl.x,
        y: isl.y + isl.r * 0.55,
        lit: false,
        color: BEACON_COLORS[i],
      };
    });
    // One part per island, hidden at its landmark.
    this.parts = world.islands.map((isl, i) => {
      const spot = landmarkSpot(world, isl);
      return {
        id: i,
        island: isl.id,
        x: spot.x + 46,
        y: spot.y + 34,
        taken: false,
        bob: i * 1.3,
      };
    });
    this.minigame = null; // {beacon, keys:[], idx, t}
    this.log = [];
    this.victory = false;
    this.victoryT = 0;
  }

  litCount() {
    return this.beacons.filter((b) => b.lit).length;
  }

  objective() {
    if (this.victory) return 'Rescue incoming! You did it.';
    const lit = this.litCount();
    if (lit >= QUEST.partsNeeded) return 'All beacons burning — watch the sky!';
    const next = this.beacons.find((b) => !b.lit);
    const part = this.parts[next.id];
    if (part.taken) return `Repair the ${next.name} (press E there)`;
    return `Find a radio part at ${this.world.islands[next.id].name} and repair the beacon`;
  }

  // Interact key near things: parts, beacons, boat dock, ostrich. Returns an action string.
  tryInteract(player, boat, ostrich, particles, toast) {
    if (this.minigame) return;
    // Board / leave boat
    if (player.onBoat) {
      if (this.world.isLand(player.x + Math.cos(boat.ang) * 40, player.y + Math.sin(boat.ang) * 40) || true) {
        player.onBoat = false;
        boat.manned = false;
        player.x += Math.cos(boat.ang) * 34;
        player.y += Math.sin(boat.ang) * 34;
        if (!this.world.isLand(player.x, player.y)) { player.x -= Math.cos(boat.ang) * 68; player.y -= Math.sin(boat.ang) * 68; }
        toast('Stepped ashore');
      }
      return;
    }
    if (player.onOstrich) {
      player.onOstrich = false;
      ostrich.manned = false;
      toast('Dismounted the ostrich');
      return;
    }
    // Board boat if near a moored boat
    const d = Math.hypot(player.x - boat.x, player.y - boat.y);
    if (!this.world.isLand(boat.x, boat.y) && d < 42) {
      player.onBoat = true;
      boat.manned = true;
      toast('Boarded the skiff — WASD to sail');
      return;
    }
    // Mount ostrich
    if (Math.hypot(player.x - ostrich.x, player.y - ostrich.y) < 40) {
      player.onOstrich = true;
      ostrich.manned = true;
      toast('Riding the ostrich!');
      return;
    }
    // Pick up a part
    for (const p of this.parts) {
      if (!p.taken && Math.hypot(player.x - p.x, player.y - p.y) < 34) {
        p.taken = true;
        player.carriedPart = p.id;
        toast(`Got the ${this.world.islands[p.id].name} radio part`);
        this.pushLog(`Found radio part #${p.id + 1} at ${this.world.islands[p.id].name}`);
        return;
      }
    }
    // Start repair at a beacon if carrying its part
    for (const b of this.beacons) {
      if (!b.lit && Math.hypot(player.x - b.x, player.y - b.y) < 44) {
        if (player.carriedPart === b.id) {
          this.startMinigame(b);
          toast('Repairing… follow the arrows!');
        } else {
          toast('You need this island\'s radio part first');
        }
        return;
      }
    }
    toast('Nothing to do here — look for sparkles');
  }

  startMinigame(beacon) {
    const arrows = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
    const keys = [];
    for (let i = 0; i < QUEST.repairSteps; i++) keys.push(arrows[(Math.random() * 4) | 0]);
    this.minigame = { beacon, keys, idx: 0, t: 0 };
  }

  // Returns true when the sequence completes the repair.
  minigameKey(key) {
    const m = this.minigame;
    if (!m) return false;
    const names = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
    if (key === m.keys[m.idx]) {
      m.idx++;
      m.t = 0;
      if (m.idx >= m.keys.length) {
        this.completeRepair(m.beacon);
        this.minigame = null;
        return true;
      }
      return false;
    }
    m.t += 0; // wrong key just stalls; time pressure handled in update
    return false;
  }

  updateMinigame(dt) {
    if (!this.minigame) return;
    this.minigame.t += dt;
    if (this.minigame.t > QUEST.repairWindow) {
      this.minigame.idx = 0;
      this.minigame.t = 0;
    }
  }

  completeRepair(beacon) {
    beacon.lit = true;
    this.pushLog(`${beacon.name} is LIT`);
    // Consume the carried part
    this.carriedCleared = true;
  }

  pushLog(text) {
    this.log.unshift({ text, t: 0 });
    if (this.log.length > 6) this.log.pop();
  }

  update(dt, player, particles) {
    for (const l of this.log) l.t += dt;
    this.updateMinigame(dt);
    if (player.carriedPart !== null && this.carriedCleared) {
      player.carriedPart = null;
      this.carriedCleared = false;
    }
    for (const b of this.beacons) {
      if (!b.lit) continue;
      b.beam = (b.beam ?? 0) + dt;
    }
    if (!this.victory && this.litCount() >= QUEST.partsNeeded) {
      this.victory = true;
      this.victoryT = 0;
      this.pushLog('All five beacons lit — rescue plane inbound!');
    }
    if (this.victory) this.victoryT += dt;
  }
}
