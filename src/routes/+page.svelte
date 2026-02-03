<script lang="ts">
	import { Mode } from '$lib';
	import { type SortingAlgorithm, AlgorithmType } from '$lib/algorithm';
	import Menu from '$lib/components/Menu.svelte';
	import Visualizer from '$lib/components/Visualizer.svelte';

	let mode = $state(Mode.NONE);
	let algorithmTypes: AlgorithmType[] = $state([]);

	const backToMenu = () => {
		mode = Mode.NONE;
		algorithmTypes = [];
	};
</script>

<div>
	{#if mode === Mode.NONE}
		<Menu bind:mode bind:algorithmTypes />
	{:else}
		<button class="backBtn" onclick={backToMenu}>Back</button>
		<Visualizer {mode} {algorithmTypes} />
	{/if}
</div>

<style>
	div {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;

		width: 100%;
		height: 100%;
		min-height: 100svh;
		min-width: 100svw;
	}

	.backBtn {
		position: absolute;
		top: 2rem;
		left: 2rem;
		margin: 0;

		padding: 12px 28px;
		font-size: 1rem;
		font-weight: 500;
		cursor: pointer;
		background: none;
		color: #f0f0f0;
		border: 2px solid #555;
		border-radius: 8px;
		outline: none;
		transition: all 0.2s ease;
	}

	button:hover {
		background-color: #444;
		border-color: #777;
	}

	button:active {
		transform: scale(0.97);
		background-color: #222;
	}
</style>
