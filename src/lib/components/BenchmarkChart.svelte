<script lang="ts">
	import type { BenchMarkResults } from '$lib';
	import { AlgorithmTimeComplexityMap, SortingAlgorithm } from '$lib/algorithm';
	import { Chart, type ChartOptions } from 'chart.js/auto';
	import { onMount } from 'svelte';

	let chartCanvas: HTMLCanvasElement;

	type Props = {
		benchmarkResults: BenchMarkResults[];
		algorithm: SortingAlgorithm;
	};

	let { benchmarkResults, algorithm }: Props = $props();

	onMount(() => {
		let algorithmTimeComplexity = AlgorithmTimeComplexityMap.get(algorithm.algorithmType);
		if (!algorithmTimeComplexity) return;
		if (benchmarkResults.length === 0) return;
		// To make the X-axis a true linear scale, we provide the data as {x, y} points.
		const actualData = benchmarkResults.map((r) => ({
			x: r.elementCount,
			y: r.stepsTaken
		}));

		const lastDataPoint = actualData[actualData.length - 1];

		// 1. Derive a single, representative scaling constant 'c' from the actual data,
		//    using the known time complexity of the algorithm to get the best fit.
		//    This c will make the theoretical graphs relative to the actual graph.
		const lastN = lastDataPoint.x;
		let divisor = 1;
		switch (algorithmTimeComplexity) {
			case 'O(n log n)':
				divisor = lastN > 0 ? lastN * Math.log2(lastN) : 1;
				break;
			case 'O(n^2)':
				divisor = lastN * lastN;
				break;
			case 'O(n)':
				divisor = lastN;
				break;
			default:
				divisor = lastN;
				break;
		}
		const c = lastDataPoint.y / divisor;

		// 2. Apply this SAME constant 'c' to all theoretical curves. This preserves the
		//    true mathematical relationship between them for an accurate comparison.

		// Theoretical O(n log n)
		const nLogNScaled = benchmarkResults.map((r) => {
			const n = r.elementCount;
			return { x: n, y: n > 0 ? c * n * Math.log10(n) : 0 };
		});

		// Theoretical O(n^2)
		const nSquaredScaled = benchmarkResults.map((r) => {
			const n = r.elementCount;
			return { x: n, y: c * n * n };
		});

		// Theoretical O(n)
		const nScaled = benchmarkResults.map((r) => {
			const n = r.elementCount;
			return { x: n, y: c * n };
		});

		// 3. Set the Y-axis scale based on the actual data, not the theoretical outliers.
		const actualYMax = Math.max(...actualData.map((p) => p.y));
		const yAxisMax = actualYMax * 1.2; // Add 20% padding

		const options: ChartOptions = {
			scales: {
				x: {
					type: 'linear',
					title: {
						display: true,
						text: 'Number of Elements (n)'
					}
				},
				y: {
					type: 'linear',
					title: {
						display: true,
						text: 'Steps Taken'
					},
					max: yAxisMax
				}
			}
		};

		let ctx = chartCanvas.getContext('2d');
		if (ctx) {
			new Chart(ctx, {
				type: 'line',
				data: {
					datasets: [
						{
							label: 'Theoretical O(n log n)',
							data: nLogNScaled,
							borderColor: 'rgb(255, 99, 132)',
							borderDash: [5, 5],
							tension: 0.1
						},
						{
							label: 'Theoretical O(n)',
							data: nScaled,
							borderColor: 'rgb(255, 159, 64)',
							borderDash: [5, 5],
							tension: 0.1
						},
						{
							label: 'Theoretical O(n^2)',
							data: nSquaredScaled,
							borderColor: 'rgb(54, 162, 235)',
							borderDash: [5, 5],
							tension: 0.1
						},
						{
							label: 'Actual Steps Taken',
							data: actualData,
							borderColor: 'rgb(75, 192, 192)',
							backgroundColor: 'rgba(75, 192, 192, 0.5)',
							tension: 0.1,
							fill: true
						}
					]
				},
				options: options
			});
		}
	});
</script>

<div>
	<h2>Time complexity analysis for {algorithm.algorithmType}</h2>
	<canvas bind:this={chartCanvas}></canvas>
</div>

<style>
	div {
		padding: 1rem;
		margin-top: 1rem;
	}
	h2 {
		text-align: center;
		margin: 1rem;
	}
</style>
