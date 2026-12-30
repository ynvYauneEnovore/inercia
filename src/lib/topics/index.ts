import { caida } from './caida';
import { choques } from './choques';
import { circular } from './circular';
import { energia } from './energia';
import { mru } from './mru';
import { mrua } from './mrua';
import { plano } from './plano';
import { tiro } from './tiro';
import { Random, type Problem, type Topic } from './types';
import { vectores } from './vectores';

export interface Unit {
	slug: string;
	title: string;
	topics: Topic[];
	/** Lo que falta para completar la unidad. */
	next: string[];
}

/** El programa de Física 1, en el orden en que se suele dictar. */
export const units: Unit[] = [
	{
		slug: 'cinematica',
		title: 'Vectores y cinemática',
		topics: [vectores, mru, mrua, caida, tiro, circular],
		next: []
	},
	{
		slug: 'fuerzas',
		title: 'Fuerzas y equilibrio',
		topics: [plano],
		next: [
			'Leyes de Newton y poleas',
			'Equilibrio de fuerzas',
			'Torque y cuerpo rígido',
			'Fuerza centrípeta y gravitación'
		]
	},
	{
		slug: 'energia-y-momento',
		title: 'Energía y momento',
		topics: [energia, choques],
		next: ['Potencia', 'Máquinas simples', 'Impulso']
	},
	{
		slug: 'rotacion',
		title: 'Rotación y oscilaciones',
		topics: [],
		next: [
			'Momento de inercia',
			'Energía de rotación y momento angular',
			'Movimiento armónico simple',
			'Péndulo'
		]
	},
	{
		slug: 'fluidos',
		title: 'Sólidos y fluidos',
		topics: [],
		next: ['Densidad y elasticidad', 'Fluidos en reposo', 'Fluidos en movimiento']
	}
];

export const topics = units.flatMap((unit) => unit.topics);

export const topicBy = (slug: string) => topics.find((topic) => topic.slug === slug);

export const unitOf = (slug: string) =>
	units.find((unit) => unit.topics.some((topic) => topic.slug === slug));

export const initialParams = (topic: Topic) =>
	Object.fromEntries(topic.controls.map((control) => [control.key, control.initial]));

/** Sin `type`, el tipo de problema también sale de la semilla. */
export function makeProblem(topic: Topic, seed: number, type: number | null = null): Problem {
	const random = new Random(seed);
	const drawn = random.pick(0, topic.templates.length - 1);
	return (topic.templates[type ?? drawn] ?? topic.templates[drawn]).make(random);
}
