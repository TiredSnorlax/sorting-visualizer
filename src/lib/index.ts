// place files you want to import through the `$lib` alias in this folder.

export function shuffleArray(array: number[]): number[] {
	for (let i = array.length - 1; i > 0; i--) {
		// Pick a random index from 0 to i
		const j = Math.floor(Math.random() * (i + 1));

		// Swap elements at indices i and j
		[array[i], array[j]] = [array[j], array[i]];
	}
	return array;
}

export function shuffledArray(length: number): number[] {
	return shuffleArray(Array.from({ length }, (_, i) => i));
}

export enum Mode {
	NONE,
	SORTING,
	COMPARISON,
	BENCHMARKING
}

export interface BenchMarkResults {
	elementCount: number;
	stepsTaken: number;
}
