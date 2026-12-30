import { choques } from './choques';
import { energia } from './energia';
import { mrua } from './mrua';
import { plano } from './plano';
import { portada } from './portada';
import { tiro } from './tiro';
import type { Make } from './types';
import { vectores } from './vectores';

export const scenes: Record<string, Make> = {
	portada,
	vectores,
	mrua,
	'tiro-parabolico': tiro,
	'plano-inclinado': plano,
	energia,
	choques
};
