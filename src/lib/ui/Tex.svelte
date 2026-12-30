<script lang="ts">
	import katex from 'katex';

	let { tex, block = false }: { tex: string; block?: boolean } = $props();
	const html = $derived(katex.renderToString(tex, { displayMode: block, throwOnError: false }));
</script>

<!-- eslint-disable-next-line svelte/no-at-html-tags -- lo genera KaTeX con fórmulas del código -->
<span class={{ block }}>{@html html}</span>

<style>
	.block {
		display: block;
		overflow-x: auto;
		overflow-y: hidden;
		padding-block: 4px;
	}
	.block :global(.katex-display) {
		margin: 0;
		text-align: left;
	}
	.block :global(.katex-display > .katex) {
		text-align: left;
	}
</style>
