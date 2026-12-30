import { error } from '@sveltejs/kit';
import { topicBy, topics } from '#lib/topics/index.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => topics.map(({ slug }) => ({ tema: slug }));

export const load: PageLoad = ({ params }) => {
	if (!topicBy(params.tema)) error(404, 'Ese tema no existe');
	return { slug: params.tema };
};
