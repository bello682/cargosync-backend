const Vehicle = require("../models/Vehicle");
const Driver = require("../models/Driver");
const HttpError = require("../utils/HttpError");

// Vehicles
const listVehicles = async (req, res, next) => {
	try {
		const vehicles = await Vehicle.find().populate("currentDriver", "name phone").sort({ createdAt: -1 });
		res.json({ success: true, vehicles });
	} catch (err) {
		next(err);
	}
};

const createVehicle = async (req, res, next) => {
	try {
		const vehicle = await Vehicle.create(req.body);
		res.status(201).json({ success: true, vehicle });
	} catch (err) {
		next(err);
	}
};

const updateVehicle = async (req, res, next) => {
	try {
		const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
		if (!vehicle) return next(new HttpError("Vehicle not found.", 404));
		res.json({ success: true, vehicle });
	} catch (err) {
		next(err);
	}
};

const deleteVehicle = async (req, res, next) => {
	try {
		const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
		if (!vehicle) return next(new HttpError("Vehicle not found.", 404));
		res.json({ success: true, message: "Vehicle deleted." });
	} catch (err) {
		next(err);
	}
};

// Drivers
const listDrivers = async (req, res, next) => {
	try {
		const drivers = await Driver.find().populate("assignedVehicle", "plateNumber type").sort({ createdAt: -1 });
		res.json({ success: true, drivers });
	} catch (err) {
		next(err);
	}
};

const createDriver = async (req, res, next) => {
	try {
		const driver = await Driver.create(req.body);
		res.status(201).json({ success: true, driver });
	} catch (err) {
		next(err);
	}
};

const updateDriver = async (req, res, next) => {
	try {
		const driver = await Driver.findByIdAndUpdate(req.params.id, req.body, { new: true });
		if (!driver) return next(new HttpError("Driver not found.", 404));
		if (req.body.assignedVehicle) {
			await Vehicle.findByIdAndUpdate(req.body.assignedVehicle, { currentDriver: driver._id });
		}
		res.json({ success: true, driver });
	} catch (err) {
		next(err);
	}
};

const deleteDriver = async (req, res, next) => {
	try {
		const driver = await Driver.findByIdAndDelete(req.params.id);
		if (!driver) return next(new HttpError("Driver not found.", 404));
		res.json({ success: true, message: "Driver deleted." });
	} catch (err) {
		next(err);
	}
};

module.exports = {
	listVehicles,
	createVehicle,
	updateVehicle,
	deleteVehicle,
	listDrivers,
	createDriver,
	updateDriver,
	deleteDriver,
};
