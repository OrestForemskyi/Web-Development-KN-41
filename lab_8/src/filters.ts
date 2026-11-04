import { APISensor } from './app.js';

const API_URL = "https://6aea37003d3dd3d37be63b27.mockapi.io/api/v1/sensors";
let activeSensors: APISensor[] = [];

const sensorList = document.querySelector<HTMLDivElement>("#sensor-list");
const districtFilter = document.querySelector<HTMLSelectElement>("#district-filter");
const criticalFilter = document.querySelector<HTMLInputElement>("#critical-filter");


function createSensorCard(sensor: APISensor): HTMLElement {
    const card = document.createElement("article");
    card.classList.add("sensor-card-lab6");
    

    const noiseLvl = Number(sensor.noiseLevel);
    let statusClass = "normal";
    if (noiseLvl > 55 && noiseLvl <= 70) statusClass = "warning";
    if (noiseLvl > 70) statusClass = "critical";

    card.classList.add(`sensor-card--${statusClass}`);

    const header = document.createElement("div");
    header.classList.add("sensor-card-header");
    const title = document.createElement("h3");
    title.textContent = sensor.id;
    const badge = document.createElement("span");
    badge.classList.add("sensor-badge");
    badge.textContent = statusClass;
    header.append(title, badge);

    const body = document.createElement("div");
    body.classList.add("sensor-card-body");
    const district = document.createElement("p");
    district.textContent = `📍 ${sensor.district || sensor.name || 'Невідомо'} район`;
    const location = document.createElement("p");
    location.textContent = `🏢 ${sensor.location || 'Локація не вказана'}`;
    body.append(district, location);

    const footer = document.createElement("div");
    footer.classList.add("sensor-card-footer");
    const levelText = document.createElement("span");
    levelText.textContent = `🔊 Рівень шуму:`;
    const levelValue = document.createElement("strong");
    levelValue.textContent = `${sensor.noiseLevel} дБ`;
    footer.append(levelText, levelValue);

    card.append(header, body, footer);
    return card;
}


function renderSensors(sensorArray: APISensor[]): void {
    if (!sensorList) return;
    sensorList.replaceChildren(); 
    
    sensorArray.forEach((sensor) => {
        const card = createSensorCard(sensor);
        sensorList.append(card);
    });
}


function applyFilters(): void {
    if (!districtFilter || !criticalFilter) return;

    const selectedDistrict = districtFilter.value;
    const criticalOnly = criticalFilter.checked;

    const filteredSensors = activeSensors.filter((sensor) => {
        const dist = sensor.district || sensor.name || 'Невідомо';
        const matchesDistrict = selectedDistrict === "all" || dist.includes(selectedDistrict);
        
        const noiseLvl = Number(sensor.noiseLevel);
        const isCritical = noiseLvl > 70;
        const matchesStatus = !criticalOnly || isCritical;
        
        return matchesDistrict && matchesStatus;
    });

    renderSensors(filteredSensors);
}

async function loadFiltersData(): Promise<void> {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Помилка API");
        activeSensors = await response.json();
        renderSensors(activeSensors);
    } catch (e) {
        console.error(e);
    }
}

if (districtFilter && criticalFilter && sensorList) {
    districtFilter.addEventListener("change", applyFilters);
    criticalFilter.addEventListener("change", applyFilters);

    loadFiltersData();
}