<script lang="ts">
	import { onMount } from 'svelte';
	import { theme } from '../theme.svelte';
	import type { Made } from '../three/scenes/types';
	import type { Inset, Stage } from '../three/stage';
	import type { Params } from '../topics/types';

	interface Props {
		name: string;
		label: string;
		params?: Params;
		t?: number;
		/** Bordes que tapa la interfaz, según el ancho de la ventana. */
		inset: (wide: boolean) => Inset;
		set?: (key: string, value: number) => void;
	}
	let { name, label, params = {}, t = 0, inset, set = () => undefined }: Props = $props();

	let host = $state<HTMLElement>();
	let stage = $state.raw<Stage>();
	let made = $state.raw<Made>();
	let failed = $state(false);

	onMount(() => {
		let gone = false;
		const wide = matchMedia('(min-width: 960px)');
		const fit = () => {
			if (stage) stage.inset = inset(wide.matches);
		};
		// Three.js pesa: se baja después de mostrar la página.
		Promise.all([import('../three/stage'), import('../three/scenes')])
			.then(([{ Stage }, { scenes }]) => {
				if (gone || !host) return;
				const next = new Stage(host);
				next.show((kit) => (made = scenes[name](kit, (key, value) => set(key, value))));
				stage = next;
				fit();
			})
			.catch(() => (failed = true));
		wide.addEventListener('change', fit);
		return () => {
			gone = true;
			wide.removeEventListener('change', fit);
			stage?.dispose();
		};
	});

	$effect(() => {
		if (stage) stage.dark = theme.dark;
	});
	$effect(() => {
		made?.update({ ...params }, t);
		stage?.draw();
	});
</script>

<div bind:this={host} class={['scene', { ready: stage }]} role="img" aria-label={label}>
	{#if failed}<p>
			Tu navegador no pudo abrir la escena 3D. Los datos y la práctica funcionan igual.
		</p>{/if}
</div>

<style>
	.scene {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.scene :global(canvas) {
		display: block;
		opacity: 0;
		transition: opacity 0.5s;
	}
	.ready :global(canvas) {
		opacity: 1;
	}
	p {
		position: absolute;
		top: 45%;
		left: 24px;
		max-width: 40ch;
	}
</style>
