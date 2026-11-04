export class NoiseMeasurement {
    value: number;
    measuredAt: Date;

    constructor(value: number, measuredAt: Date = new Date()) {
        this.value = value;
        this.measuredAt = measuredAt;
    }

    isValid(): boolean {
        return Number.isFinite(this.value) && this.value >= 0 && this.value <= 200;
    }
    
    toString(): string {
        return `${this.value} dB (${this.measuredAt.toLocaleTimeString()})`;
    }
}