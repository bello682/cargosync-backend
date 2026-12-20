const { Router } = require("express");
const {
  listWarehouses,
  createWarehouse,
  deleteWarehouse,
  listItems,
  createItem,
  updateItem,
  deleteItem,
  transferItem,
} = require("../controllers/warehouseController");
const { protect, requireRole } = require("../middlewares/authMiddleware");

const router = Router();

router.get("/", protect, listWarehouses);
router.post("/", protect, requireRole("admin"), createWarehouse);
router.delete("/:id", protect, requireRole("admin"), deleteWarehouse);

router.get("/items/all", protect, listItems);
router.post("/items", protect, createItem);
router.patch("/items/:id", protect, updateItem);
router.post("/items/:id/transfer", protect, transferItem);
router.delete("/items/:id", protect, deleteItem);

module.exports = router;
