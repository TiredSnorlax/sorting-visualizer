type SwapFunc = (index1: number, index2: number) => void;
type OverwriteFunc = (index: number, value: number) => void;

export const bubbleSort = (array: number[], swapFunc: SwapFunc) => {
	const n = array.length;
	for (let i = 0; i < n - 1; i++) {
		let swapped = false;
		for (let j = 0; j < n - i - 1; j++) {
			if (array[j] > array[j + 1]) {
				swapFunc(j, j + 1);
				swapped = true;
			}
		}
		// If not elements were swapped in a full pass, the array is already sorted
		if (!swapped) {
			break;
		}
	}
};

export const insertionSort = (array: number[], swapFunc: SwapFunc) => {
	const n = array.length;
	for (let i = 1; i < n; i++) {
		let j = i;
		while (j > 0 && array[j - 1] > array[j]) {
			swapFunc(j - 1, j);
			j -= 1;
		}
	}
};

export const selectionSort = (array: number[], swapFunc: SwapFunc) => {
	const n = array.length;
	for (let i = 0; i < n - 1; i++) {
		let minIndex = i;
		for (let j = i + 1; j < n; j++) {
			if (array[j] < array[minIndex]) {
				minIndex = j;
			}
		}
		if (minIndex !== i) {
			swapFunc(i, minIndex);
		}
	}
};

export const mergeSort = (
	array: number[],
	relativeStart: number,
	overwriteFunc: OverwriteFunc
): number[] => {
	if (array.length <= 1) {
		return array;
	}

	let middle = Math.floor(array.length / 2);
	let leftArr = array.slice(0, middle);
	let rightArr = array.slice(middle, array.length);

	let left = mergeSort(leftArr, relativeStart, overwriteFunc);
	let right = mergeSort(rightArr, relativeStart + middle, overwriteFunc);

	return merge(left, right, relativeStart, overwriteFunc);
};

const merge = (
	left: number[],
	right: number[],
	relativeStart: number,
	overWriteFunc: OverwriteFunc
): number[] => {
	let out: number[] = [];

	let leftIndex = 0;
	let rightIndex = 0;

	// Merge arrays while there are elements in both
	while (leftIndex < left.length && rightIndex < right.length) {
		if (left[leftIndex] <= right[rightIndex]) {
			out.push(left[leftIndex]);
			overWriteFunc(relativeStart + out.length - 1, left[leftIndex]);
			leftIndex++;
		} else {
			out.push(right[rightIndex]);
			overWriteFunc(relativeStart + out.length - 1, right[rightIndex]);
			rightIndex++;
		}
	}

	// Handle remaining elements in the left array, if any
	while (leftIndex < left.length) {
		out.push(left[leftIndex]);
		overWriteFunc(relativeStart + out.length - 1, left[leftIndex]);
		leftIndex++;
	}

	// Handle remaining elements in the right array, if any
	while (rightIndex < right.length) {
		out.push(right[rightIndex]);
		overWriteFunc(relativeStart + out.length - 1, right[rightIndex]);
		rightIndex++;
	}

	return out;
};

export const quickSort = (array: number[], left: number, right: number, swapFunc: SwapFunc) => {
	if (left < right) {
		let pivot = partition(array, swapFunc, left, right);
		quickSort(array, left, pivot - 1, swapFunc);
		quickSort(array, pivot + 1, right, swapFunc);
	}
};

const partition = (array: number[], swapFunc: SwapFunc, left: number, right: number): number => {
	let pivot = array[right];
	// This pointer will track the position to swap smaller elements
	// or the final position of the pivot when there is nothing else to swap
	let pointer = left;

	for (let i = left; i < right; i++) {
		if (array[i] < pivot) {
			swapFunc(i, pointer);
			pointer++;
		}
	}

	swapFunc(right, pointer);

	return pointer;
};

export const heapSort = (array: number[], swapFunc: SwapFunc) => {
	let n = array.length;

	// This will return a sorted (max) heap
	buildMaxHeap(array, swapFunc);

	// Swap the first element (largest) and the last element
	// Then rebuild the heap
	// Loop
	for (let i = n - 1; i > 0; i--) {
		swapFunc(0, i);
		n--;
		heapify(array, 0, n, swapFunc);
	}
};

// Initial building of max-heap
const buildMaxHeap = (array: number[], swapFunc: SwapFunc) => {
	const n = array.length;
	// There are only n/2-1 number of parent nodes.
	for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
		heapify(array, i, n, swapFunc);
	}
};

// Helper function to create a max-heap
const heapify = (array: number[], parent: number, n: number, swapFunc: SwapFunc) => {
	const left = 2 * parent + 1;
	const right = 2 * parent + 2;

	let max = parent;

	// If left child is larger than parent
	if (left < n && array[left] > array[max]) {
		max = left;
	}

	// If right child is larger than parent
	if (right < n && array[right] > array[max]) {
		max = right;
	}

	// If largest is not parent => Parent and child swapped
	if (max != parent) {
		swapFunc(parent, max);
		// Build heap for affected sub tree
		heapify(array, max, n, swapFunc);
	}
};

const countSort = (array: number[], exp: number, overwriteFunc: OverwriteFunc) => {
	const length = array.length;
	let out = new Array(length);

	let count = Array(10).fill(0);

	// Store count of occurrences of each digit
	for (let i = 0; i < length; i++) {
		const digit = Math.floor(array[i] / exp) % 10;
		count[digit]++;
	}

	// Change count[i] so that count[i] now contains actual
	// position of this digit in output array
	for (let i = 1; i < 10; i++) {
		count[i] += count[i - 1];
	}

	// Build the output array
	for (let i = length - 1; i >= 0; i--) {
		const digit = Math.floor(array[i] / exp) % 10;
		out[count[digit] - 1] = array[i];
		overwriteFunc(count[digit] - 1, array[i]);
		count[digit]--;
	}

	return out;
};

export const radixSort = (array: number[], overwriteFunc: OverwriteFunc, maxNumber: number) => {
	// This is where the sorted values will be kept
	let sortedArr = [...array];

	// Sorts each number by digit, starting from the least significant digit
	for (let exp = 1; Math.floor(maxNumber / exp) > 0; exp *= 10) {
		const sortedIteration = countSort(sortedArr, exp, overwriteFunc);
		sortedArr = sortedIteration;
	}

	return sortedArr;
};
