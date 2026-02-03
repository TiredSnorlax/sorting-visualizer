<script lang="ts">
	import { AlgorithmType } from '$lib/algorithm';
	import { Mode } from '../index';

	let { mode = $bindable<Mode>(), algorithmTypes = $bindable<AlgorithmType[]>() } = $props();

	let pendingMode = $state(Mode.NONE);

	const setMode = (newMode: Mode) => {
		pendingMode = newMode;
	};

	const toggleAlgorithm = (type: AlgorithmType) => {
		if (algorithmTypes.includes(type)) {
			algorithmTypes = algorithmTypes.filter((t: AlgorithmType) => t !== type);
		} else if (pendingMode === Mode.COMPARISON) {
			// Allow multiple selections for comparison
			algorithmTypes.push(type);
		} else {
			algorithmTypes = [type];
		}
	};

	const onConfirm = () => {
		if (pendingMode !== Mode.NONE && algorithmTypes.length > 0) mode = pendingMode;
	};

	const onBack = () => {
		pendingMode = Mode.NONE;
		algorithmTypes = [];
	};
</script>

<div>
	<h2>Sorting Visualizer</h2>
	{#if pendingMode === Mode.NONE}
		<div class="mode-selection">
			<p>Select a mode to begin</p>
			<button onclick={() => setMode(Mode.SORTING)}>Visualize</button>
			<button onclick={() => setMode(Mode.COMPARISON)}>Compare</button>
			<button onclick={() => setMode(Mode.BENCHMARKING)}>Benchmark</button>
		</div>
	{:else}
		<div class="algorithm-selection">
			{#if pendingMode === Mode.COMPARISON}
				<p>Select 2 or more sorting algorithms to compare</p>
			{:else}
				<p>Select a sorting algorithm</p>
			{/if}
			{#each Object.values(AlgorithmType) as algo}
				<button class:selected={algorithmTypes.includes(algo)} onclick={() => toggleAlgorithm(algo)}
					>{algo}</button
				>
			{/each}
		</div>
		<div class="confirmation-buttons">
			<button onclick={onBack}>Back</button>
			<button onclick={onConfirm}>Confirm</button>
		</div>
	{/if}
</div>

<style>
	div {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1rem;
		padding: 2rem 0;
		text-align: center;
		width: 100%;
	}

	h2 {
		font-size: 2.5rem;
		font-weight: 600;
		color: #ffffff;
		margin: 0;
	}

	p {
		font-size: 1.1rem;
		color: #b0b0b0;
		margin: 0;
		max-width: 400px;
	}

	button {
		margin: 0;
		padding: 12px 28px;
		font-size: 1rem;
		font-weight: 500;
		cursor: pointer;
		background-color: #333;
		color: #f0f0f0;
		border: 1px solid #555;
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

	button.selected {
		background-color: #f0f0f0;
		color: #1c1c1c;
		border-color: #f0f0f0;
	}

	.mode-selection button {
		width: 100%;
		max-width: 400px;
	}

	.algorithm-selection button {
		width: 100%;
		max-width: 400px;
	}

	.confirmation-buttons {
		display: flex;
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		width: 100%;
		max-width: 400px;
	}

	.confirmation-buttons button {
		width: 100%;
		max-width: 200px;
	}

	.confirmation-buttons button:first-child {
		background: none;
		color: #f0f0f0;
		border-color: #555;
		border-width: 2px;
	}

	.confirmation-buttons button:first-child:hover {
		border-color: #777;
	}

	.confirmation-buttons button:last-child {
		background-color: #f0f0f0;
		color: #1c1c1c;
		border-color: #f0f0f0;
	}
</style>
