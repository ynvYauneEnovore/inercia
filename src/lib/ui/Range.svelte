<script lang="ts">
	interface Props {
		id?: string;
		label?: string;
		value: number;
		min: number;
		max: number;
		step: number | 'any';
		disabled?: boolean;
		oninput: (value: number) => void;
	}
	let { id, label, value, min, max, step, disabled = false, oninput }: Props = $props();
	const done = $derived(max > min ? ((value - min) / (max - min)) * 100 : 0);
</script>

<input
	type="range"
	{id}
	aria-label={label}
	{min}
	{max}
	{step}
	{value}
	{disabled}
	style:--done="{done}%"
	oninput={(event) => oninput(event.currentTarget.valueAsNumber)}
/>
