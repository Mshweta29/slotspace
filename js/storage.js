const STORAGE_KEYS = {
    vehicles: "slotspace_vehicles",
    sessions: "slotspace_sessions"
};

function readStorage(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch (error) {
        console.error("Could not read saved data:", error);
        return [];
    }
}

function saveStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Could not save data:", error);
        alert("Could not save data. Your browser storage may be full or blocked.");
        return false;
    }
}

function getVehicles() {
    return readStorage(STORAGE_KEYS.vehicles);
}

function saveVehicles(vehicles) {
    saveStorage(STORAGE_KEYS.vehicles, vehicles);
}

function getSessions() {
    return readStorage(STORAGE_KEYS.sessions);
}

function saveSessions(sessions) {
    saveStorage(STORAGE_KEYS.sessions, sessions);
}
