import { beforeEach, expect, it, vi } from 'vitest';

const saved = new Map<string, string>();
vi.stubGlobal('localStorage', {
	getItem: (key: string) => saved.get(key) ?? null,
	setItem: (key: string, value: string) => saved.set(key, value)
});

/** Un módulo nuevo equivale a recargar la página. */
async function reload() {
	vi.resetModules();
	return (await import('./progress.svelte')).progress;
}

beforeEach(() => saved.clear());

it('abrir un tema al recargar no borra el avance', async () => {
	(await reload()).win('mrua');
	const progress = await reload();
	progress.visit('mrua');
	progress.load();
	expect(progress.of('mrua')).toBe(1);
});

it('un guardado dañado empieza de cero', async () => {
	saved.set('inercia-progress', '{');
	const progress = await reload();
	progress.load();
	expect(progress.of('mrua')).toBe(0);
});
