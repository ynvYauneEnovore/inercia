import type { Object3D } from 'three';
import type { Params } from '../../topics/types';
import type { Kit } from '../kit';
import type { Build } from '../stage';

export type Made = Build & {
	objects: Object3D[];
	update: (p: Params, t: number) => void;
};

/** `set` cambia un dato desde la escena, al arrastrar. */
export type Make = (kit: Kit, set: (key: string, value: number) => void) => Made;
