<script lang="ts">
	import { InstructionType, type Instruction, type SortingAlgorithm } from '$lib/algorithm';
	import { SoundPlayer } from '$lib/sound';

	type Props = {
		algorithm: SortingAlgorithm;
		currentStep: number;
		displayStep: boolean;
		hasSound: boolean;
		minSoundFreq: number;
		maxSoundFreq: number;
	};

	let { algorithm, currentStep, displayStep, hasSound, minSoundFreq, maxSoundFreq }: Props =
		$props();
	let canvasEle: HTMLCanvasElement | null = null;
	let finished = $state(false);

	const soundPlayer = new SoundPlayer();

	const drawCanvas = (
		list: number[],
		currentInstruction: Instruction | null,
		displayStep: boolean
	) => {
		if (!canvasEle) return;
		const MAX_HEIGHT = canvasEle.height * 0.9;
		const STEP_H = MAX_HEIGHT / list.length;
		const STEP_W = canvasEle.width / list.length;

		let drawText = displayStep && list.length <= 20;

		const ctx = canvasEle.getContext('2d')!;
		ctx.fillStyle = 'black';
		ctx.fillRect(0, 0, canvasEle.width, canvasEle.height);

		ctx.font = '20px Arial';

		for (const [index, value] of list.entries()) {
			ctx.fillStyle = 'green';
			if (currentInstruction) {
				if (currentInstruction.type === InstructionType.SWAP) {
					if (index === currentInstruction.payload[0] || index === currentInstruction.payload[1]) {
						ctx.fillStyle = 'red';
						if (hasSound) soundPlayer.playValueSound(list[index], list.length);
					}
				} else if (currentInstruction.type === InstructionType.OVERWRITE) {
					if (currentInstruction.payload.index === index) {
						ctx.fillStyle = 'red';
						if (hasSound) soundPlayer.playValueSound(list[index], list.length);
					}
				}
			}
			let height = STEP_H * (value + 1);
			let width = STEP_W;
			let x = index * STEP_W;

			ctx.fillRect(x, canvasEle.height - height, width, height);
			if (drawText) {
				ctx.fillStyle = 'white';
				ctx.fillText((value + 1).toString(), x + 10, canvasEle.height - height - 10);
			}
		}
	};

	const displayTime = () => {
		if (!algorithm) return '';
		if (algorithm.timeTaken > 3000) {
			return (algorithm.timeTaken / 1000).toFixed(2) + ' s';
		} else {
			return algorithm.timeTaken.toFixed(0) + ' ms';
		}
	};

	let currentInstructionText = (currentStep: number) => {
		if (!algorithm) return '';
		// The current step is the one we are about to perform
		const instruction = algorithm.instructions[algorithm.currentStep];

		if (!instruction) {
			return finished ? 'Finished!' : 'Ready to start.';
		}

		let stepCount = `Step ${currentStep + 1}: `;

		switch (instruction.type) {
			case InstructionType.SWAP:
				return `${stepCount} Swap elements at index ${instruction.payload[0]} and ${instruction.payload[1]}`;
			case InstructionType.OVERWRITE:
				// The original array is initialised from 0 => Adding 1 to make all values non-zero
				return `${stepCount} Overwrite index ${instruction.payload.index} with value ${instruction.payload.newValue + 1}`;
			default:
				return `Unknown instruction`;
		}
	};

	$effect(() => {
		if (algorithm.finished) {
			finished = true;
		} else {
			finished = false;
		}
		if (currentStep >= 0 && currentStep < algorithm.instructions.length) {
			drawCanvas(algorithm.displayArray, algorithm.instructions[currentStep], displayStep);
		} else {
			// Handle initial draw for new algorithm or on mount
			drawCanvas(algorithm.displayArray, null, displayStep);
		}
	});

	$effect(() => {
		soundPlayer.updateFrequencyRange(minSoundFreq, maxSoundFreq);
	});
</script>

<div class="container">
	<div class="canvas-container">
		<canvas bind:this={canvasEle} id="canvas" width="1000" height="800"></canvas>
		{#if finished}
			<div class="summary">
				<h2>{algorithm.algorithmType} Finished!</h2>
				<p>Total Steps: {algorithm.instructions.length}</p>
				<p>Time taken: {displayTime()}</p>
			</div>
		{/if}
	</div>
	{#if displayStep}
		<div class="instruction-display">
			{#key currentStep}
				<p>
					{currentInstructionText(algorithm.currentStep)}
				</p>
			{/key}
		</div>
	{/if}
</div>

<style>
	.canvas-container {
		position: relative;
	}

	canvas {
		border: none;
		outline: none;

		width: 100%;
		height: 100%;
	}

	.summary {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);

		display: flex;
		justify-content: center;
		align-items: center;
		flex-direction: column;
		gap: 1rem;
	}

	.instruction-display {
		align-self: center;
		background-color: rgba(0, 0, 0, 0.2);
		border: 1px solid #444;
		border-radius: 8px;
		padding: 1rem 1.5rem;
		margin: 1rem auto;
		width: 100%;
		max-width: 600px;
		text-align: center;
	}

	.instruction-display p {
		margin: 0;
		font-family: 'Courier New', Courier, monospace;
		color: #f0f0f0;
		font-size: 1rem;
	}
</style>
