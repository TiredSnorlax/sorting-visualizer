import {
	bubbleSort,
	insertionSort,
	selectionSort,
	mergeSort,
	quickSort,
	heapSort,
	radixSort
} from './sorting';

export enum AlgorithmType {
	BUBBLE = 'Bubble Sort',
	INSERTION = 'Insertion Sort',
	SELECTION = 'Selection Sort',
	MERGE = 'Merge Sort',
	QUICK = 'Quick Sort',
	HEAP = 'Heap Sort',
	RADIX = 'Radix Sort'
}

export enum TimeComplexity {
	N = 'O(n)',
	NSquared = 'O(n^2)',
	NLogN = 'O(n log n)',
	Special = 'Special'
}

export let AlgorithmTimeComplexityMap = new Map<AlgorithmType, TimeComplexity>([
	[AlgorithmType.BUBBLE, TimeComplexity.NSquared],
	[AlgorithmType.INSERTION, TimeComplexity.NSquared],
	[AlgorithmType.SELECTION, TimeComplexity.NSquared],
	[AlgorithmType.MERGE, TimeComplexity.NLogN],
	[AlgorithmType.QUICK, TimeComplexity.NLogN],
	[AlgorithmType.HEAP, TimeComplexity.NLogN],
	[AlgorithmType.RADIX, TimeComplexity.Special]
]);

export enum InstructionType {
	SWAP = 'swap',
	OVERWRITE = 'overwrite'
}

export type Instruction =
	| { type: InstructionType.SWAP; payload: [number, number] }
	| {
			type: InstructionType.OVERWRITE;
			payload: { index: number; oldValue: number; newValue: number };
	  };

export class SortingAlgorithm {
	array: number[];
	displayArray: number[];
	currentStep: number = -1;
	algorithmType: AlgorithmType;
	instructions: Instruction[] = [];
	timeTaken: number = 0;
	finished: boolean = false;

	constructor(array: number[], algorithmType: AlgorithmType) {
		this.array = array;
		// Creates a deep copy for the display array
		this.displayArray = [...array];
		this.algorithmType = algorithmType;
	}

	sort(): void {
		const overwriteFunc = (index: number, value: number) => this.overwrite(index, value);
		const swapFunc = (index1: number, index2: number) => this.swap(index1, index2);

		switch (this.algorithmType) {
			case AlgorithmType.BUBBLE:
				bubbleSort(this.array, swapFunc);
				break;
			case AlgorithmType.INSERTION:
				insertionSort(this.array, swapFunc);
				break;
			case AlgorithmType.SELECTION:
				selectionSort(this.array, swapFunc);
				break;
			case AlgorithmType.MERGE:
				mergeSort(this.array, 0, overwriteFunc);
				break;
			case AlgorithmType.QUICK:
				quickSort(this.array, 0, this.array.length - 1, swapFunc);
				break;
			case AlgorithmType.HEAP:
				heapSort(this.array, swapFunc);
				break;
			case AlgorithmType.RADIX:
				radixSort(this.array, overwriteFunc, this.array.length - 1);
				break;
			default:
				throw new Error('Unknown algorithm type' + this.algorithmType);
		}
	}

	swap(index1: number, index2: number) {
		let temp = this.array[index1];
		this.array[index1] = this.array[index2];
		this.array[index2] = temp;
		this.instructions.push({ type: InstructionType.SWAP, payload: [index1, index2] });
	}

	overwrite(index: number, value: number) {
		// Capture the old value from the *original* array state before generating the instruction
		const oldValue = this.array[index];
		this.instructions.push({
			type: InstructionType.OVERWRITE,
			payload: { index: index, oldValue: oldValue, newValue: value }
		});
		// Also update the original array so subsequent overwrite calls get the correct old value
		this.array[index] = value;
	}

	displaySwap(index1: number, index2: number) {
		const temp = this.displayArray[index1];
		this.displayArray[index1] = this.displayArray[index2];
		this.displayArray[index2] = temp;
	}

	displayOverwrite(index: number, value: number) {
		this.displayArray[index] = value;
	}

	step(): boolean {
		this.currentStep++;
		if (this.currentStep >= this.instructions.length) return true;
		const instruction = this.instructions[this.currentStep];

		switch (instruction.type) {
			case InstructionType.SWAP:
				this.displaySwap(instruction.payload[0], instruction.payload[1]);
				break;
			case InstructionType.OVERWRITE:
				this.displayOverwrite(instruction.payload.index, instruction.payload.newValue);
				break;
		}

		return this.isSorted();
	}

	stepBack(): boolean {
		this.currentStep--;
		if (this.currentStep <= 0) return true;
		const instruction = this.instructions[this.currentStep - 1];

		switch (instruction.type) {
			case InstructionType.SWAP:
				// A swap is its own inverse
				this.displaySwap(instruction.payload[0], instruction.payload[1]);
				break;
			case InstructionType.OVERWRITE:
				// To reverse an overwrite, we restore the old value
				this.displayOverwrite(instruction.payload.index, instruction.payload.oldValue);
				break;
		}

		return false; // It's never "sorted" if we just went backwards
	}

	isSorted(): boolean {
		return this.currentStep >= this.instructions.length;
	}
}
