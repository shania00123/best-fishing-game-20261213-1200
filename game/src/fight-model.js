// The fight: a fish with stamina and readable surges. Reel to gain line,
// ease off when it runs, steer with the fish to bleed tension. Mashing
// snaps the line; doing nothing lets it shake free.
export class Fight {
  constructor(species, kg, distance, mods) {
    this.species = species; this.kg = kg;
    this.distance = distance; this.startDistance = distance;
    this.stamina = 55 + species.fight * 38 + kg * 4;
    this.maxStamina = this.stamina;
    this.tension = 22; this.angle = 0; this.fishX = 0;
    this.surgeIn = 1.6; this.surging = 0; this.slack = 0;
    this.mods = mods; this.time = 0; this.outcome = null;
  }
  // Returns 'landed', 'snapped', 'escaped' or null. dt in seconds.
  update(dt, reeling, steer, rng) {
    if (this.outcome) return this.outcome;
    this.time += dt;
    this.surgeIn -= dt;
    if (this.surgeIn <= 0 && this.surging <= 0) {
      this.surging = 0.9 + rng() * 0.7;
      this.surgeIn = 2.0 + rng() * 2.2 - Math.min(0.8, this.species.fight * 0.25);
      this.surgeDir = rng() < 0.5 ? -1 : 1;
    }
    if (this.surging > 0) this.surging -= dt;
    const surge = this.surging > 0 ? 1 : 0;
    // The fish swims across the water; steering with it calms the line.
    this.fishX += (surge ? this.surgeDir * 46 : Math.sin(this.time * 0.9) * 14) * dt;
    this.fishX = Math.max(-150, Math.min(150, this.fishX));
    const aligned = Math.abs(steer - Math.sign(this.fishX || 1)) < 0.5 && Math.abs(this.fishX) > 24;

    if (reeling) {
      const gain = (surge ? 0.6 : 5.2) * this.mods.reelSpeed * (this.stamina > 30 ? 0.75 : 1.15);
      this.distance = Math.max(0, this.distance - gain * dt);
      this.tension += (surge ? 46 : 11) * this.species.fight * dt / this.mods.tensionCap;
      this.stamina -= (surge ? 3.5 : 8.5) * dt;
      this.slack = 0;
    } else {
      this.tension -= 30 * dt;
      this.distance += (surge ? 3.4 : 0.7) * dt;
      this.stamina = Math.min(this.maxStamina, this.stamina + 2.2 * dt);
      this.slack += dt;
    }
    if (aligned) this.tension -= 13 * dt;
    if (surge && !reeling) this.stamina -= 5 * dt; // a run it is allowed costs it
    this.tension = Math.max(0, Math.min(112, this.tension));
    this.stamina = Math.max(0, this.stamina);

    if (this.tension >= 100) this.outcome = 'snapped';
    else if (this.slack > 4.5 && this.stamina > 25) this.outcome = 'escaped';
    else if (this.distance <= this.mods.landRange && this.stamina < 62) this.outcome = 'landed';
    else if (this.stamina <= 0 && this.distance <= this.mods.landRange + 6) this.outcome = 'landed';
    return this.outcome;
  }
  get tensionBand() {
    if (this.tension < 45) return 'safe';
    if (this.tension < 72) return 'working';
    if (this.tension < 90) return 'danger';
    return 'snapping';
  }
}
