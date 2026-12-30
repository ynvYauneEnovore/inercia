import { caida } from './caida';
import { choques } from './choques';
import { circular } from './circular';
import { energia } from './energia';
import { mru } from './mru';
import { mrua } from './mrua';
import { plano } from './plano';
import { portada } from './portada';
import { tiro } from './tiro';
import type { Make } from './types';
import { vectores } from './vectores';

export const scenes: Record<string, Make> = {
	portada,
	vectores,
	mru,
	mrua,
	'caida-libre': caida,
	'movimiento-circular': circular,
	'tiro-parabolico': tiro,
	'plano-inclinado': plano,
	energia,
	choques
};
