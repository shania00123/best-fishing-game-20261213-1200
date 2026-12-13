// The catch ledger: every fish counted, weighed and priced, so the day
// always has a worth you can read at a glance.
export class CatchLedger {
  constructor() { this.entries = []; }
  add(species, kg, value, spotName) {
    const entry = { n: this.entries.length + 1, species, kg, value, spotName };
    this.entries.push(entry);
    return entry;
  }
  get count() { return this.entries.length; }
  get totalValue() { return this.entries.reduce((s, e) => s + e.value, 0); }
  get totalKg() { return Math.round(this.entries.reduce((s, e) => s + e.kg, 0) * 100) / 100; }
  get best() {
    return this.entries.reduce((b, e) => (!b || e.value > b.value ? e : b), null);
  }
  bySpecies() {
    const rows = new Map();
    for (const e of this.entries) {
      const row = rows.get(e.species.id) || { species: e.species, count: 0, kg: 0, value: 0 };
      row.count += 1; row.kg += e.kg; row.value += e.value;
      rows.set(e.species.id, row);
    }
    return [...rows.values()].sort((a, b) => b.value - a.value);
  }
}
