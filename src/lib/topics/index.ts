import { choques } from './choques';
import { energia } from './energia';
import { mrua } from './mrua';
import { plano } from './plano';
import { tiro } from './tiro';
import { Random, type Problem, type Topic } from './types';
import { vectores } from './vectores';

/** En el orden en que conviene estudiarlos. */
export const topics: Topic[] = [vectores, mrua, tiro, plano, energia, choques];

export const topicBy = (slug: string) => topics.find((topic) => topic.slug === slug);

export const initialParams = (topic: Topic) =>
	Object.fromEntries(topic.controls.map((control) => [control.key, control.initial]));

export function makeProblem(topic: Topic, seed: number): Problem {
	const random = new Random(seed);
	const template = topic.templates[random.pick(0, topic.templates.length - 1)];
	return template(random);
}
