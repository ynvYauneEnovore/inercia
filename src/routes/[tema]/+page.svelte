<script lang="ts">
	import { topicBy, topics } from '#lib/topics/index.ts';
	import TopicView from '#lib/ui/TopicView.svelte';

	let { data }: { data: { slug: string } } = $props();
	const topic = $derived(topicBy(data.slug) ?? topics[0]);
</script>

<svelte:head>
	<title>{topic.title} | Inercia</title>
	<meta name="description" content={topic.lead} />
</svelte:head>

{#key topic.slug}<TopicView {topic} />{/key}
