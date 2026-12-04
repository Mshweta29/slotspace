const PARKING_CAPACITY = 50;
const RATES = {
    Bike:  { first: 15, extra: 10 },
    Car:   { first: 30, extra: 20 },
    SUV:   { first: 40, extra: 25 },
    Other: { first: 30, extra: 20 }
};

function calculateFee(vehicleType, hours) {
    const rate = RATES[vehicleType] || RATES.Other;
    return rate.first + Math.max(0, hours - 1) * rate.extra;
}

function registerVehicle(details) {
    const vehicles = getVehicles();
    const vehicleNumber = details.vehicleNumber.toUpperCase().replace(/[\s-]/g, "");

    const duplicateVehicle = vehicles.some(vehicle => vehicle.vehicleNumber === vehicleNumber);

    if (duplicateVehicle) return { success: false, message: "This vehicle is already registered." };

    const newVehicle = {
        id: crypto.randomUUID(),
        ownerName: toTitleCase(details.ownerName),
        mobile: details.mobile.trim(),
        documentType: details.documentType,
        vehicleNumber,
        vehicleType: details.vehicleType,
        rfidCardId: createRFIDId(vehicles),
        status: "Registered",
        createdAt: new Date().toISOString()
    };

    vehicles.push(newVehicle);
    saveVehicles(vehicles);
    return { success: true, vehicle: newVehicle };
}

function createRFIDId(vehicles) {
    let nextNumber = 1;
    const usedIds = vehicles.map(vehicle => vehicle.rfidCardId);
    while (usedIds.includes(`SS-${String(nextNumber).padStart(4, "0")}`)) {
        nextNumber++;
    }
    return `SS-${String(nextNumber).padStart(4, "0")}`;
}

function processRFIDScan(cardId) {
    const normalizedId = cardId.trim().toUpperCase();
    const vehicles = getVehicles();
    const vehicle = vehicles.find(item => item.rfidCardId === normalizedId);

    if (!vehicle) return { success: false, message: "RFID card not found. Register the vehicle first." };

    const sessions = getSessions();
    const activeSession = sessions.find(session => session.vehicleId === vehicle.id && !session.exitTime);

    if (activeSession) {
        const exitTime = new Date();
        const entryTime = new Date(activeSession.entryTime);
        const durationMs = exitTime - entryTime;
        const durationHours = Math.max(1, Math.ceil(durationMs / (1000 * 60 * 60)));
        const fee = calculateFee(vehicle.vehicleType, durationHours);

        activeSession.exitTime = exitTime.toISOString();
        activeSession.durationHours = durationHours;
        activeSession.fee = fee;
        vehicle.status = "Registered";
        saveSessions(sessions);
        saveVehicles(vehicles);

        return { success: true, action: "exit", vehicle, session: activeSession, message: `${vehicle.vehicleNumber} checked out. Parking fee: ₹${fee}.` };
    }

    const occupiedSlots = sessions.filter(session => !session.exitTime).length;
    if (occupiedSlots >= PARKING_CAPACITY) {
        return { success: false, message: "Parking is full. No available slots." };
    }

    const newSession = {
        id: crypto.randomUUID(),
        vehicleId: vehicle.id,
        vehicleNumber: vehicle.vehicleNumber,
        rfidCardId: vehicle.rfidCardId,
        entryTime: new Date().toISOString(),
        exitTime: null,
        durationHours: null,
        fee: null
    };

    sessions.push(newSession);
    vehicle.status = "Parked";
    saveSessions(sessions);
    saveVehicles(vehicles);

    return { success: true, action: "entry", vehicle, session: newSession, message: `${vehicle.vehicleNumber} checked in successfully.` };
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleString();
}

function formatDuration(hours) {
    if (!hours) return "—";
    return `${hours} hour${hours === 1 ? "" : "s"}`;
}

function deleteVehicle(id) {
    const vehicle = getVehicles().find(item => item.id === id);
    if (!vehicle) return { success: false, message: "Vehicle not found." };
    if (vehicle.status === "Parked") return { success: false, message: "Check the vehicle out before deleting it." };
    saveVehicles(getVehicles().filter(item => item.id !== id));
    saveSessions(getSessions().filter(session => session.vehicleId !== id));
    return { success: true };
}

function resetData() {
    saveVehicles([]);
    saveSessions([]);
}

function seedDemoData() {
    const demo = [
        ["Aarav Sharma", "9876543210", "ABCDE1234F", "MH12AB1234", "Car"],
        ["Priya Patil", "9123456780", "FGHIJ5678K", "MH14CD5678", "Bike"],
        ["Rohan Deshmukh", "9988776655", "KLMNO4321P", "MH12EF9012", "SUV"]
    ];
    const hoursAgo = [3.5, 0.5, null];
    demo.forEach(([ownerName, mobile, documentNumber, vehicleNumber, vehicleType], i) => {
        const res = registerVehicle({ ownerName, mobile, documentType: "PAN", documentNumber, vehicleNumber, vehicleType });
        if (!res.success || hoursAgo[i] === null) return;
        const vehicles = getVehicles(), sessions = getSessions();
        const entry = new Date(Date.now() - hoursAgo[i] * 3600000);
        const hrs = Math.max(1, Math.ceil(hoursAgo[i]));
        sessions.push({ id: crypto.randomUUID(), vehicleId: res.vehicle.id, vehicleNumber: res.vehicle.vehicleNumber,
            rfidCardId: res.vehicle.rfidCardId, entryTime: entry.toISOString(), exitTime: new Date().toISOString(),
            durationHours: hrs, fee: calculateFee(vehicleType, hrs) });
        saveSessions(sessions);
        if (i === 1) { // keep one vehicle currently parked
            sessions[sessions.length - 1].exitTime = null; sessions[sessions.length - 1].durationHours = null; sessions[sessions.length - 1].fee = null;
            vehicles.find(x => x.id === res.vehicle.id).status = "Parked";
            saveSessions(sessions); saveVehicles(vehicles);
        }
    });
}
