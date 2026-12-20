const Warehouse = require("../models/Warehouse");
const WarehouseItem = require("../models/WarehouseItem");
const HttpError = require("../utils/HttpError");
const { logAction } = require("../utils/auditLogger");

const listWarehouses = async (req, res, next) => {
  try {
    const warehouses = await Warehouse.find().sort({ createdAt: -1 });
    res.json({ success: true, warehouses });
  } catch (err) {
    next(err);
  }
};

const createWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.create(req.body);
    res.status(201).json({ success: true, warehouse });
  } catch (err) {
    next(err);
  }
};

const deleteWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findByIdAndDelete(req.params.id);
    if (!warehouse) return next(new HttpError("Warehouse not found.", 404));
    await WarehouseItem.deleteMany({ warehouse: warehouse._id });

    logAction({
      admin: req.admin,
      action: "delete",
      resource: "Warehouse",
      resourceId: req.params.id,
      meta: { name: warehouse.name },
    });

    res.json({ success: true, message: "Warehouse deleted." });
  } catch (err) {
    next(err);
  }
};

const listItems = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.warehouse) query.warehouse = req.query.warehouse;
    const items = await WarehouseItem.find(query)
      .populate("warehouse", "name city country")
      .sort({ createdAt: -1 });
    res.json({ success: true, items });
  } catch (err) {
    next(err);
  }
};

const createItem = async (req, res, next) => {
  try {
    const item = await WarehouseItem.create(req.body);
    res.status(201).json({ success: true, item });
  } catch (err) {
    next(err);
  }
};

const updateItem = async (req, res, next) => {
  try {
    const item = await WarehouseItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true },
    );
    if (!item) return next(new HttpError("Inventory item not found.", 404));
    res.json({ success: true, item });
  } catch (err) {
    next(err);
  }
};

const deleteItem = async (req, res, next) => {
  try {
    const item = await WarehouseItem.findByIdAndDelete(req.params.id);
    if (!item) return next(new HttpError("Inventory item not found.", 404));
    res.json({ success: true, message: "Item deleted." });
  } catch (err) {
    next(err);
  }
};

// Moves `quantity` units of an item from its current warehouse into another warehouse.
// If a matching SKU already exists in the destination, its quantity is increased; otherwise
// a new item record is created there.
const transferItem = async (req, res, next) => {
  try {
    const { toWarehouseId, quantity } = req.body;
    const qty = Number(quantity);
    if (!toWarehouseId || !qty || qty <= 0) {
      return next(
        new HttpError(
          "toWarehouseId and a positive quantity are required.",
          400,
        ),
      );
    }

    const sourceItem = await WarehouseItem.findById(req.params.id);
    if (!sourceItem)
      return next(new HttpError("Inventory item not found.", 404));
    if (String(sourceItem.warehouse) === String(toWarehouseId)) {
      return next(
        new HttpError(
          "Source and destination warehouses must be different.",
          400,
        ),
      );
    }
    if (sourceItem.quantity < qty) {
      return next(
        new HttpError(
          `Only ${sourceItem.quantity} units available to transfer.`,
          400,
        ),
      );
    }

    const destinationWarehouse = await Warehouse.findById(toWarehouseId);
    if (!destinationWarehouse)
      return next(new HttpError("Destination warehouse not found.", 404));

    sourceItem.quantity -= qty;
    await sourceItem.save();

    let destinationItem = await WarehouseItem.findOne({
      warehouse: toWarehouseId,
      sku: sourceItem.sku,
    });
    if (destinationItem) {
      destinationItem.quantity += qty;
      await destinationItem.save();
    } else {
      destinationItem = await WarehouseItem.create({
        warehouse: toWarehouseId,
        sku: sourceItem.sku,
        description: sourceItem.description,
        quantity: qty,
      });
    }

    logAction({
      admin: req.admin,
      action: "update",
      resource: "WarehouseItem",
      resourceId: sourceItem._id,
      meta: { transferredQty: qty, toWarehouseId },
    });

    res.json({
      success: true,
      source: sourceItem,
      destination: destinationItem,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listWarehouses,
  createWarehouse,
  deleteWarehouse,
  listItems,
  createItem,
  updateItem,
  deleteItem,
  transferItem,
};
