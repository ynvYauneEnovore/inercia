<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
</script>

<div>
	<h1>{page.status === 404 ? 'Esta página no existe' : 'Algo falló'}</h1>
	<p>{page.error?.message}</p>
	<a class="button" href={resolve('/')}>Ver los temas</a>
</div>

<style>
	div {
		display: grid;
		justify-items: start;
		gap: 16px;
		min-height: 60svh;
		align-content: center;
		padding: 96px 28px;
	}
</style>
