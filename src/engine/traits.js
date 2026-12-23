// The species table as the rules walk it: each with its id, and by layer.
import { SPECIES, SPECIES_IDS } from '../data/species.js';

export const SP = SPECIES_IDS.map((id) => ({ id, ...SPECIES[id] }));
export const BY_LAYER = { ground: SP.filter((p) => p.layer === 'ground'), shrub: SP.filter((p) => p.layer === 'shrub'), canopy: SP.filter((p) => p.layer === 'canopy') };
export const SPI = Object.fromEntries(SP.map((p) => [p.id, p]));
export const speciesOf = (id) => SPI[id];
