<script lang="ts">
	import AlgorithmCanvas from '$lib/components/AlgorithmCanvas.svelte';
	import { Mode, shuffledArray, type BenchMarkResults } from '$lib';
	import {
		AlgorithmTimeComplexityMap,
		AlgorithmType,
		SortingAlgorithm,
		TimeComplexity
	} from '$lib/algorithm';
	import { untrack } from 'svelte';
	import BenchmarkChart from './BenchmarkChart.svelte';
	import { browser } from '$app/environment';

	type Props = {
		mode: Mode;
		algorithmTypes: AlgorithmType[];
	};

	let { mode, algorithmTypes }: Props = $props();

	const BENCHMARK_LENGHTS = [10, 50, 100, 250, 500, 1000];
	const BENCMARK_LENGTHS_LONG = [10, 50, 100, 250, 500, 1000, 2500, 5000];

	let benchmarkResults: BenchMarkResults[] = $state([]);

	let algorithms: SortingAlgorithm[] = $state([]);
	let step = $state(-1);
	let started = $state(false);
	let finished = $state(false);

	// --- Settings Variables ---
	let numberOfElements = $state(100); // number of elements to sort
	let tps = $state(200); // ticks per second
	let tickLength = $derived(1000 / tps);
	let hasSound = $state(true);
	let minSoundFreq = $state(200);
	let maxSoundFreq = $state(1000);

	// --- LocalStorage Logic ---
	const SETTINGS_KEY = 'sorting-visualizer-settings';

	// Load settings from localStorage when the component mounts on the client
	if (browser) {
		const savedSettingsRaw = localStorage.getItem(SETTINGS_KEY);
		if (savedSettingsRaw) {
			try {
				const savedSettings = JSON.parse(savedSettingsRaw);
				if (savedSettings.numberOfElements) numberOfElements = savedSettings.numberOfElements;
				if (savedSettings.tps) tps = savedSettings.tps;
				if (savedSettings.hasSound) hasSound = savedSettings.hasSound;
				if (savedSettings.minSoundFreq) minSoundFreq = savedSettings.minSoundFreq;
				if (savedSettings.maxSoundFreq) maxSoundFreq = savedSettings.maxSoundFreq;
			} catch (e) {
				console.error('Failed to parse settings from localStorage', e);
				localStorage.removeItem(SETTINGS_KEY); // Clear corrupted data
			}
		}
	}

	// Animation Controls
	let animationFrameId: number | null = $state(null);
	let lastTime = $state(0);
	let timeAccumulator = $state(0);

	const createAlgorithms = (numEle: number): SortingAlgorithm[] => {
		let list = shuffledArray(numEle);
		let algorithmsTemp: SortingAlgorithm[] = [];

		for (let type of algorithmTypes) {
			let algo = new SortingAlgorithm([...list], type);
			algorithmsTemp.push(algo);
		}

		return algorithmsTemp;
	};

	const createBenchmarkAlgorithms = (): SortingAlgorithm[] => {
		let algorithms: SortingAlgorithm[] = [];
		let type = algorithmTypes[0];

		let timeComplexity = AlgorithmTimeComplexityMap.get(type);
		let benchmarkLengths = BENCHMARK_LENGHTS;

		if (timeComplexity === TimeComplexity.NLogN || timeComplexity === TimeComplexity.Special) {
			benchmarkLengths = BENCMARK_LENGTHS_LONG;
		}

		for (let i = 0; i < benchmarkLengths.length; i++) {
			let list = shuffledArray(benchmarkLengths[i]);
			let algo = new SortingAlgorithm([...list], type);
			algorithms.push(algo);
		}

		return algorithms;
	};

	const animationLoop = () => {
		let now = Date.now();
		let deltaTime = now - lastTime;
		lastTime = now;
		// In case the interval is large and animationLoops runs before the next frame
		timeAccumulator += deltaTime;

		if (timeAccumulator >= tickLength) {
			// Processing multiple steps in one iteration helps to bypass the cap of setInterval
			const stepsToProcess = Math.floor(timeAccumulator / tickLength);

			for (let i = 0; i < stepsToProcess; i++) {
				for (const algo of algorithms) {
					algo.timeTaken += timeAccumulator / stepsToProcess;
				}
				if (stepForward()) {
					pause();
					return;
				}
			}

			timeAccumulator %= tickLength;
		}
		animationFrameId = requestAnimationFrame(animationLoop);
	};

	const pause = () => {
		if (animationFrameId) {
			cancelAnimationFrame(animationFrameId);
			animationFrameId = null;
		}
	};

	const run = () => {
		if (animationFrameId) return;
		lastTime = Date.now();
		animationFrameId = requestAnimationFrame(animationLoop);
	};

	const startVisualization = () => {
		started = true;
		finished = false;
		// The loop adds the first step
		step = -1;
		timeAccumulator = 0;
		for (const algo of algorithms) {
			algo.sort();
		}
		run();
	};

	const restart = () => {
		init();
		startVisualization();
	};

	const resume = () => {
		if (!finished) {
			run();
		}
	};

	const onStepForward = () => {
		if (finished) return;

		if (!started) {
			started = true;
			for (const algo of algorithms) {
				algo.sort();
			}
		}

		stepForward();
	};

	// Returns true if all algorithms are finished
	const stepForward = (): boolean => {
		let finishedCount = 0;
		step++;
		for (const algo of algorithms) {
			if (algo.step()) {
				finishedCount++;
				algo.finished = true;
			}
		}

		if (finishedCount === algorithms.length) {
			finished = true;
			benchmarkResults = [];
			for (const algo of algorithms) {
				benchmarkResults.push({
					elementCount: algo.array.length,
					stepsTaken: algo.instructions.length
				});
			}
			return true;
		}
		return false;
	};

	const stepBackward = () => {
		// If we step back from a finished state, it's no longer finished
		if (finished) {
			finished = false;
			for (const algo of algorithms) {
				algo.finished = false;
			}
		}

		for (const algo of algorithms) {
			step--;
			algo.stepBack();
		}
	};

	const init = () => {
		started = false;
		finished = false;
		step = -1;

		if (mode === Mode.BENCHMARKING) {
			algorithms = createBenchmarkAlgorithms();
			tps = 10000;
		} else {
			algorithms = createAlgorithms(numberOfElements);
		}
	};

	$effect(() => {
		// This untrack is to ensure that it does not get called when its dependencies change
		untrack(() => {
			pause();
		});
		init();
	});

	$effect(() => {
		const settings = {
			numberOfElements,
			tps,
			hasSound,
			minSoundFreq,
			maxSoundFreq
		};

		console.log(numberOfElements);

		const timeoutId = setTimeout(() => {
			if (browser) {
				localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
			}
		}, 500); // Debounce saves by 500ms

		// This will run before the effect re-runs
		return () => {
			clearTimeout(timeoutId);
		};
	});

	const onChangeClamped = (event: Event, min: number, max: number) => {
		let ele = event.target as HTMLInputElement;
		let value = parseInt(ele.value);
		if (value < min) {
			return min;
		} else if (value > max) {
			return max;
		}

		return value;
	};
</script>

<div class="container">
	{#if mode === Mode.SORTING}
		{#if algorithms.length > 0}
			<div class="canvas-container">
				<div class="algorithm">
					<h2>{algorithms[0].algorithmType}</h2>
					<AlgorithmCanvas
						algorithm={algorithms[0]}
						currentStep={step}
						displayStep={started && !animationFrameId}
						{hasSound}
						{minSoundFreq}
						{maxSoundFreq}
					/>
				</div>
			</div>
		{/if}
	{:else if mode === Mode.COMPARISON}
		{#if algorithms.length > 0}
			<div class="canvas-container">
				{#each algorithms as algorithm}
					<div class="algorithm">
						<h2>{algorithm.algorithmType}</h2>
						<AlgorithmCanvas
							{algorithm}
							currentStep={step}
							displayStep={started && !animationFrameId}
							{hasSound}
							{minSoundFreq}
							{maxSoundFreq}
						/>
					</div>
				{/each}
			</div>
		{/if}
	{:else if mode === Mode.BENCHMARKING}
		{#if algorithms.length > 0}
			<div class="canvas-container">
				{#each algorithms as algorithm}
					<div class="algorithm">
						<h2>{algorithm.array.length}</h2>
						<AlgorithmCanvas
							{algorithm}
							currentStep={step}
							displayStep={started && !animationFrameId}
							{hasSound}
							{minSoundFreq}
							{maxSoundFreq}
						/>
					</div>
				{/each}
			</div>
		{/if}
	{/if}

	<!-- CONTROLS -->
	<div class="buttons">
		{#if !started}
			<button onclick={startVisualization}>Start</button>
			<div class="step-controls">
				<button onclick={onStepForward}>Next</button>
			</div>
		{:else if finished}
			<button onclick={restart}>Restart</button>
			<div class="step-controls">
				<button onclick={stepBackward}>Previous</button>
			</div>
		{:else if animationFrameId}
			<button onclick={pause}>Pause</button>
		{:else}
			<!-- Paused state -->
			<button onclick={resume}>Resume</button>
			<div class="step-controls">
				<button onclick={stepBackward}>Previous</button>
				<button onclick={onStepForward}>Next</button>
			</div>
		{/if}
	</div>

	<!-- Current Instruction Display -->
	<div class="settings">
		{#if mode !== Mode.BENCHMARKING}
			<h3>Animation</h3>
			<div class="setting">
				<label for="tps"
					>Ticks Per Second:
					<input
						type="number"
						value={tps}
						class="setting-input-number"
						min="1"
						max="1000"
						onchange={(event) => (tps = onChangeClamped(event, 1, 1000))}
					/>
				</label>
				<div class="slider-container">
					<input type="range" bind:value={tps} min="1" max="1000" />
					<div class="slider-limits">
						<span>1</span>
						<span>1000</span>
					</div>
				</div>
			</div>
			<div class="setting">
				<label for="numberOfElements"
					>Number of Elements:
					<input
						type="number"
						value={numberOfElements}
						min="5"
						max="1000"
						onchange={(event) => (numberOfElements = onChangeClamped(event, 5, 1000))}
						class="setting-input-number"
					/>
				</label>
				<div class="slider-container">
					<input type="range" bind:value={numberOfElements} min="5" max="1000" />
					<div class="slider-limits">
						<span>5</span>
						<span>1000</span>
					</div>
				</div>
			</div>
		{/if}
		<h3>Sound</h3>
		<div class="setting toggle">
			<p>Enabled:</p>
			<input id="sound" type="checkbox" bind:checked={hasSound} />
			<label for="sound"></label>
		</div>
		<div class="setting">
			<label for="minSoundFreq"
				>Min. Sound Frequency:
				<input
					type="number"
					value={minSoundFreq}
					min="20"
					max="1000"
					class="setting-input-number"
					onchange={(event) => (minSoundFreq = onChangeClamped(event, 20, 1000))}
				/>
			</label>
			<div class="slider-container">
				<input type="range" bind:value={minSoundFreq} min="20" max="1000" />
				<div class="slider-limits">
					<span>20</span>
					<span>1000</span>
				</div>
			</div>
		</div>
		<div class="setting">
			<label for="maxSoundFreq"
				>Max. Sound Frequency:
				<input
					type="number"
					value={maxSoundFreq}
					min="1000"
					max="20000"
					class="setting-input-number"
					onchange={(event) => (maxSoundFreq = onChangeClamped(event, 1000, 20000))}
				/>
			</label>
			<div class="slider-container">
				<input type="range" bind:value={maxSoundFreq} min="1000" max="20000" />
				<div class="slider-limits">
					<span>1000</span>
					<span>20000</span>
				</div>
			</div>
		</div>
	</div>

	<!-- Benchmark results -->
	{#if mode === Mode.BENCHMARKING && benchmarkResults.length > 0}
		<BenchmarkChart {benchmarkResults} algorithm={algorithms[0]} />
	{/if}
</div>

<style>
	h2 {
		font-size: 1.75rem;
		font-weight: 500;
		color: #ffffff;
		margin: 1rem;
		text-align: center;
	}

	.container {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		justify-content: center;
		gap: 0.5rem;

		width: 100%;
		min-height: 100vh;
		margin: 0 auto;

		padding: 2rem;
		padding-top: 5rem;
		max-width: 1400px;
	}

	.canvas-container {
		align-self: center;

		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 1rem;
		/*display: flex;
		flex-direction: row;
		gap: 2rem;
		align-items: flex-end;
		justify-content: center;
		width: 100%;
		flex-wrap: wrap;*/
	}

	.algorithm {
		flex: 1 1 0;
		min-width: 300px;
		max-width: 1000px;
	}

	.buttons {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 1rem;
		padding: 1rem 0;
	}

	.buttons button {
		padding: 10px 24px;
		font-size: 1rem;
		font-weight: 500;
		cursor: pointer;
		background-color: #333;
		color: #f0f0f0;
		border: 1px solid #555;
		border-radius: 8px;
		outline: none;
		transition: all 0.2s ease;
		margin-left: 0; /* Override old style */
	}

	.buttons button:hover {
		background-color: #444;
		border-color: #777;
	}

	.buttons button:active {
		transform: scale(0.97);
		background-color: #222;
	}

	.step-controls {
		display: flex;
		align-items: center;
		gap: 1rem;
		border-left: 1px solid #555;
		padding-left: 1rem;
	}

	.settings {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.5rem;
		width: 100%;
	}

	.settings h3 {
		width: 100%;
		max-width: 400px;
		text-align: start;
	}

	.setting {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
		max-width: 400px;
	}

	.setting.toggle {
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
	}

	.setting label {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	label,
	.setting > p {
		color: #b0b0b0;
		font-size: 0.95rem;
	}

	.slider-container {
		display: flex;
		flex-direction: column;
		width: 100%;
	}

	.slider-limits {
		display: flex;
		justify-content: space-between;
		font-size: 0.8rem;
		color: #888;
		margin-top: 4px;
	}

	input[type='range'] {
		appearance: none;
		width: 100%;
		height: 6px;
		background: #333;
		border-radius: 3px;
		outline: none;
		cursor: pointer;
	}

	input[type='range']::-webkit-slider-thumb {
		appearance: none;
		width: 20px;
		height: 20px;
		background: #b0b0b0;
		border-radius: 50%;
		transition: background 0.2s;
	}

	input[type='range']::-webkit-slider-thumb:hover {
		background: #ffffff;
	}

	.toggle input[type='checkbox'] {
		display: none;
	}
	.toggle input[type='checkbox'] + label {
		display: block;
		position: relative;
		width: 3em;
		height: 1.6em;
		border-radius: 1em;
		background: #50565a;
		box-shadow: inset 0px 0px 3px 1px rgba(0, 0, 0, 0.3);
		cursor: pointer;
		-webkit-transition: background 0.1s ease-in-out;
		transition: background 0.1s ease-in-out;
	}
	.toggle input[type='checkbox'] + label:before {
		content: '';
		display: block;
		width: 1.2em;
		height: 1.2em;
		border-radius: 1em;
		background: #fff;
		box-shadow: 2px 0px 5px rgba(0, 0, 0, 0.2);
		position: absolute;
		left: 0.2em;
		top: 0.2em;
		-webkit-transition: all 0.2s ease-in-out;
		transition: all 0.2s ease-in-out;
	}
	.toggle input[type='checkbox']:checked + label {
		background: #fff;
	}
	.toggle input[type='checkbox']:checked + label:before {
		box-shadow: -2px 0px 5px rgba(0, 0, 0, 0.2);
		background: #50565a;
		left: 1.6em;
	}

	.setting-input-number {
		background-color: #222;
		color: #f0f0f0;
		border: 1px solid #555;
		border-radius: 4px;
		padding: 2px 6px;
		width: 70px;
		text-align: center;
		font-weight: 500;
	}

	/* Hide the number input spinners for a cleaner look */
	.setting-input-number::-webkit-outer-spin-button,
	.setting-input-number::-webkit-inner-spin-button {
		-webkit-appearance: none;
		margin: 0;
	}
</style>
