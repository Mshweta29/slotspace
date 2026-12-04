document.addEventListener("DOMContentLoaded", () => {
    const pageTitle = document.getElementById("page-title");
    const views = document.querySelectorAll(".view");
    const navLinks = document.querySelectorAll(".nav-link");
    const registrationForm = document.getElementById("registration-form");
    const scanForm = document.getElementById("scan-form");

    document.getElementById("today-label").textContent = new Date().toLocaleDateString(undefined, {
        weekday: "short", month: "short", day: "numeric", year: "numeric"
    });

    function showView(viewName) {
        views.forEach(view => view.classList.toggle("active-view", view.id === `${viewName}-view`));
        navLinks.forEach(link => link.classList.toggle("active", link.dataset.view === viewName));
        pageTitle.textContent = viewName === "parking" ? "Parking Control" :
            viewName === "history" ? "Parking History" :
            viewName.charAt(0).toUpperCase() + viewName.slice(1);
        if (viewName === "dashboard") renderDashboard();
        if (viewName === "vehicles") renderVehicles();
        if (viewName === "parking") renderInsideVehicles();
        if (viewName === "history") renderHistory();
    }

    navLinks.forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            showView(link.dataset.view);
        });
    });

    document.querySelectorAll("[data-go]").forEach(button => {
        button.addEventListener("click", () => showView(button.dataset.go));
    });

    registrationForm.addEventListener("submit", event => {
        event.preventDefault();
        const message = document.getElementById("registration-message");
        const details = {
            ownerName: document.getElementById("owner-name").value,
            mobile: document.getElementById("owner-mobile").value,
            documentType: document.getElementById("document-type").value,
            documentNumber: document.getElementById("document-number").value.trim().toUpperCase(),
            vehicleNumber: document.getElementById("vehicle-number").value,
            vehicleType: document.getElementById("vehicle-type").value
        };

        if (!validateMobile(details.mobile)) {
            showMessage(message, "Enter a valid 10-digit Indian mobile number.", false);
            return;
        }
        if (!validateDocument(details.documentType, details.documentNumber)) {
            showMessage(message, `Invalid ${details.documentType} number format. Check the format and try again.`, false);
            return;
        }
        if (!validateVehicleNumber(details.vehicleNumber)) {
            showMessage(message, "Enter a valid vehicle registration format, for example MH12AB1234.", false);
            return;
        }

        const result = registerVehicle(details);
        if (!result.success) {
            showMessage(message, result.message, false);
            return;
        }

        showMessage(message, `Vehicle registered! Your simulated RFID ID is ${result.vehicle.rfidCardId}.`, true);
        registrationForm.reset();
        renderDashboard();
    });

    scanForm.addEventListener("submit", event => {
        event.preventDefault();
        const message = document.getElementById("scan-message");
        const cardId = document.getElementById("rfid-input").value;
        const result = processRFIDScan(cardId);
        showMessage(message, result.message, result.success);
        if (result.success) document.getElementById("rfid-input").value = "";
        renderDashboard();
        renderInsideVehicles();
        renderHistory();
    });

    ["document-number", "vehicle-number"].forEach(id => {
        const field = document.getElementById(id);
        field.addEventListener("input", () => {
            const pos = field.selectionStart;
            field.value = field.value.toUpperCase();
            field.setSelectionRange(pos, pos);
        });
    });
    const nameField = document.getElementById("owner-name");
    nameField.addEventListener("blur", () => { nameField.value = toTitleCase(nameField.value); });

    document.getElementById("vehicle-search").addEventListener("input", renderVehicles);

    document.getElementById("vehicles-table").addEventListener("click", event => {
        const id = event.target.dataset.delete;
        if (!id || !confirm("Delete this vehicle and its parking history?")) return;
        const result = deleteVehicle(id);
        if (!result.success) alert(result.message);
        renderVehicles();
        renderDashboard();
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
        if (!confirm("Delete ALL vehicles and parking history?")) return;
        resetData();
        renderVehicles();
        renderDashboard();
    });

    document.getElementById("seed-btn").addEventListener("click", () => {
        seedDemoData();
        renderVehicles();
        renderDashboard();
    });

    function showMessage(element, text, success) {
        element.textContent = text;
        element.classList.toggle("success", success);
    }

    function renderDashboard() {
        const vehicles = getVehicles();
        const sessions = getSessions();
        const parked = sessions.filter(session => !session.exitTime);
        const revenue = sessions.filter(session => session.exitTime).reduce((sum, session) => sum + (session.fee || 0), 0);
        const occupied = parked.length;
        const available = Math.max(0, PARKING_CAPACITY - occupied);
        const percentage = Math.round((occupied / PARKING_CAPACITY) * 100);

        document.getElementById("total-vehicles").textContent = vehicles.length;
        document.getElementById("parked-vehicles").textContent = occupied;
        document.getElementById("available-slots").textContent = available;
        document.getElementById("total-revenue").textContent = `₹${revenue.toLocaleString("en-IN")}`;
        document.getElementById("slot-map").innerHTML = Array.from({ length: 50 }, (_, i) => `<i class="${i < occupied ? "slot taken" : "slot"}"></i>`).join("");
        document.getElementById("capacity-percent").textContent = `${percentage}%`;
        document.getElementById("capacity-bar").style.width = `${percentage}%`;
        document.getElementById("capacity-occupied").textContent = occupied;
        document.getElementById("capacity-available").textContent = available;

        const events = [];
        sessions.forEach(session => {
            events.push({ ...session, type: "Entry", time: session.entryTime });
            if (session.exitTime) events.push({ ...session, type: "Exit", time: session.exitTime });
        });
        const recent = events.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 6);
        document.getElementById("recent-activity").innerHTML = recent.length ? recent.map(session => `
            <tr>
                <td>${escapeHTML(session.vehicleNumber)}</td>
                <td>${escapeHTML(session.rfidCardId)}</td>
                <td><span class="status-pill ${session.type === "Entry" ? "parked" : ""}">${session.type}</span></td>
                <td>${formatDate(session.time)}</td>
            </tr>`).join("") : '<tr><td colspan="4" class="empty-state"><img src="assets/empty.svg" alt="">No parking activity yet.</td></tr>';
    }

    function renderVehicles() {
        const search = document.getElementById("vehicle-search").value.trim().toLowerCase();
        const vehicles = getVehicles().filter(vehicle =>
            [vehicle.ownerName, vehicle.vehicleNumber, vehicle.rfidCardId].some(value => value.toLowerCase().includes(search))
        );
        document.getElementById("vehicles-table").innerHTML = vehicles.length ? vehicles.map(vehicle => `
            <tr>
                <td>${escapeHTML(vehicle.ownerName)}</td>
                <td>${escapeHTML(vehicle.vehicleNumber)}</td>
                <td><img class="type-icon" src="assets/${({Bike:"bike",Car:"car",SUV:"suv"})[vehicle.vehicleType] || "other"}.svg" alt="">${escapeHTML(vehicle.vehicleType)}</td>
                <td>${escapeHTML(vehicle.rfidCardId)}</td>
                <td><span class="status-pill ${vehicle.status === "Parked" ? "parked" : ""}">${escapeHTML(vehicle.status)}</span></td>
                <td><button class="text-button danger" data-delete="${escapeHTML(vehicle.id)}">Delete</button></td>
            </tr>`).join("") : '<tr><td colspan="6" class="empty-state">No matching vehicles found.</td></tr>';
    }

    function renderInsideVehicles() {
        const parkedSessions = getSessions().filter(session => !session.exitTime);
        const vehicles = getVehicles();
        document.getElementById("inside-list").innerHTML = parkedSessions.length ? parkedSessions.map(session => {
            const vehicle = vehicles.find(item => item.id === session.vehicleId);
            return `<div class="inside-item"><div><strong>${escapeHTML(session.vehicleNumber)}</strong><small>${escapeHTML(session.rfidCardId)} · ${vehicle ? escapeHTML(vehicle.ownerName) : "Vehicle"}</small></div><span class="status-pill parked">Parked</span></div>`;
        }).join("") : '<p class="empty-state">No vehicles are currently parked.</p>';
    }

    function renderHistory() {
        const completed = getSessions().filter(session => session.exitTime).sort((a, b) => new Date(b.exitTime) - new Date(a.exitTime));
        document.getElementById("history-table").innerHTML = completed.length ? completed.map(session => `
            <tr>
                <td>${escapeHTML(session.vehicleNumber)}</td>
                <td>${escapeHTML(session.rfidCardId)}</td>
                <td>${formatDate(session.entryTime)}</td>
                <td>${formatDate(session.exitTime)}</td>
                <td>${formatDuration(session.durationHours)}</td>
                <td>₹${session.fee}</td>
            </tr>`).join("") : '<tr><td colspan="6" class="empty-state">No completed parking sessions yet.</td></tr>';
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
        })[character]);
    }

    renderDashboard();
});
