import { NoiseSensor } from './models/NoiseSensor.js';
import { MobileNoiseSensor } from './models/MobileNoiseSensor.js';
import { MonitoringSystem } from './services/MonitoringSystem.js';

// Інтерфейс для даних з API
export interface APISensor {
    id: string;
    name?: string; // Зробимо опціональним, бо в нас був district
    district?: string;
    location?: string;
    noiseLevel: number | string; // MockAPI може повертати числа як рядки
    status?: string;
    batteryLevel?: number;
}

// Endpoint MockAPI
const API_URL = "https://6aea37003d3dd3d37be63b27.mockapi.io/api/v1/sensors";

const system = new MonitoringSystem();
// Вказуємо типи для DOM елементів
const container = document.getElementById('sensors-container') as HTMLDivElement | null;
const statsContainer = document.getElementById('system-stats') as HTMLDivElement | null;

/**
 * Функція завантаження даних із публічного API
 */
async function loadSensors(): Promise<void> {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        // Вказуємо, що отримаємо масив APISensor
        const data: APISensor[] = await response.json();

        system.sensors = [];

        data.forEach(item => {
            let sensor: NoiseSensor;
            
            if (item.batteryLevel !== undefined) {
                sensor = new MobileNoiseSensor(
                    item.id,
                    item.district || item.name || "Невідомий район",
                    item.location || item.district || "Локація не вказана",
                    Number(item.noiseLevel),
                    Number(item.batteryLevel)
                );
            } else {
                sensor = new NoiseSensor(
                    item.id,
                    item.district || item.name || "Невідомий район",
                    item.location || item.district || "Локація не вказана",
                    Number(item.noiseLevel)
                );
            }

            system.addSensor(sensor);
        });

        renderApp();

    } catch (error) {
        console.error("Не вдалося завантажити сенсори:", error);
        
        if (container) {
            container.innerHTML = `<p style="color: red; font-weight: bold;">Помилка завантаження даних із сервера. Спробуйте пізніше.</p>`;
        }
    }
}

function renderSensorCard(sensor: NoiseSensor): HTMLElement {
    const status = sensor.getStatus(); 
    const statusText = status === 'normal' ? 'НОРМА' : (status === 'warning' ? 'ПОПЕРЕДЖЕННЯ' : 'КРИТИЧНО');
    
    const card = document.createElement('article');
    card.className = `card stat-card ${status}`;
    
    let batteryInfo = '';
    if (sensor instanceof MobileNoiseSensor) {
        const warningTxt = sensor.needsCharging() ? ' <b style="color:red">(Зарядити)</b>' : '';
        batteryInfo = `<small>🔋 Батарея: ${sensor.batteryLevel}% ${warningTxt}</small>`;
    }

    card.innerHTML = `
        <span>Об'єкт: ${sensor.district}</span>
        <strong>${sensor.id}</strong>
        <small>${sensor.location}</small>
        
        <div style="margin: 15px 0;">
            <span>Рівень шуму:</span><br>
            <strong style="font-size: 24px;">${sensor.noiseLevel} дБ</strong>
        </div>
        
        <em class="status-badge status-${status}">${statusText}</em>
        ${batteryInfo}
    `;
    
    return card;
}

function renderApp(): void {
    if (!container || !statsContainer) return;

    container.innerHTML = ''; 
    
    system.sensors.forEach(sensor => {
        container.appendChild(renderSensorCard(sensor));
    });

    statsContainer.innerHTML = `
        <div style="margin-bottom: 20px;">
            <strong>Усього датчиків:</strong> ${system.sensors.length} |
            <strong>Критичних:</strong> <span style="color:red">${system.getCriticalSensors().length}</span> |
            <strong>Середній рівень по місту:</strong> ${system.getAverageNoiseLevel()} дБ
        </div>
    `;
}

loadSensors();