export class SoundPlayer {
	audioCtx: AudioContext;
	minFreq: number;
	maxFreq: number;

	constructor(minFreq: number = 200, maxFreq: number = 1000) {
		this.audioCtx = new AudioContext();
		this.minFreq = minFreq;
		this.maxFreq = maxFreq;
	}

	valueToFrequency(value: number, maxValue: number) {
		const t = value / maxValue;
		return this.minFreq * Math.pow(this.maxFreq / this.minFreq, t);
	}

	playValueSound(value: number, maxValue: number) {
		const osc = this.audioCtx.createOscillator();
		const gain = this.audioCtx.createGain();
		const now = this.audioCtx.currentTime;

		osc.type = 'sine';
		osc.frequency.value = this.valueToFrequency(value, maxValue);

		gain.gain.setValueAtTime(0, now);
		gain.gain.linearRampToValueAtTime(0.1, now + 0.01);
		gain.gain.linearRampToValueAtTime(0, now + 0.08);

		osc.connect(gain);
		gain.connect(this.audioCtx.destination);

		osc.start(now);
		osc.stop(now + 0.1);
	}

	updateFrequencyRange(minFreq: number, maxFreq: number) {
		this.minFreq = minFreq;
		this.maxFreq = maxFreq;
	}
}
