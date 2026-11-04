import { NoiseMeasurement } from './NoiseMeasurement.js';

export const NOISE_LIMITS = Object.freeze({
    normalMax: 55,
    warningMax: 70,
});

// Експортуємо тип статусу, він нам знадобиться
export type SensorStatus = "normal" | "warning" | "critical";

export class NoiseSensor {
    id: string;
    district: string;
    location: string;
    noiseLevel: number;
    measurements: NoiseMeasurement[];

    constructor(id: string, district: string, location: string, noiseLevel: number) {
        this.id = id;
        this.district = district;
        this.location = location;
        this.noiseLevel = noiseLevel;
        this.measurements = [];
        
        this.addMeasurement(new NoiseMeasurement(noiseLevel));
    }

    static isValidNoiseLevel(value: number): boolean {
        return Number.isFinite(value) && value >= 0 && value <= 200;
    }

    getStatus(): SensorStatus {
        if (this.noiseLevel <= NOISE_LIMITS.normalMax) return "normal";
        if (this.noiseLevel <= NOISE_LIMITS.warningMax) return "warning";
        return "critical";
    }

    addMeasurement(measurement: NoiseMeasurement): void {
        if (!(measurement instanceof NoiseMeasurement)) {
            throw new Error("Очікується об'єкт NoiseMeasurement");
        }
        if (measurement.isValid()) {
            this.measurements.push(measurement);
            this.noiseLevel = measurement.value;
        }
    }

    updateNoiseLevel(value: number): void {
        if (NoiseSensor.isValidNoiseLevel(value)) {
            this.noiseLevel = value;
            this.measurements.push(new NoiseMeasurement(value));
        } else {
            console.error(`Некоректне значення шуму: ${value}`);
        }
    }
}