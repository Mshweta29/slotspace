function validatePAN(pan) {
    const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
    return panPattern.test(pan.trim().toUpperCase());
}

function validateDrivingLicence(number) {
    const normalized = number.trim().toUpperCase().replace(/[\s-]+/g, "");
    return /^[A-Z]{2}[0-9]{2}[0-9]{4}[0-9]{7,11}$/.test(normalized);
}

function validateMobile(mobile) {
    return /^[6-9][0-9]{9}$/.test(mobile.trim());
}

function validateVehicleNumber(number) {
    const normalized = number.trim().toUpperCase().replace(/[\s-]/g, "");
    return /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{1,4}$/.test(normalized);
}

function validateDocument(type, number) {
    if (type === "PAN") return validatePAN(number);
    if (type === "Driving Licence") return validateDrivingLicence(number);
    return false;
}

function toTitleCase(text) {
    return text.trim().replace(/\s+/g, " ").toLowerCase().replace(/(^|[\s.'-])([a-z])/g, (m, sep, ch) => sep + ch.toUpperCase());
}
