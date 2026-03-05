import { Router } from "express";
import Vendor from "../../models/Vendor";

const router = Router();

// This MUST be "/" because the prefix is already in server.ts
router.get("/", async (req, res) => {
  try {
    const vendors = await Vendor.find().sort({ joined_date: -1 });
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch" });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    await Vendor.findByIdAndUpdate(req.params.id, { status });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

router.patch("/:id/commission", async (req, res) => {
  try {
    const { commission } = req.body;
    await Vendor.findByIdAndUpdate(req.params.id, { commission_rate: commission });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update commission" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await Vendor.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete" });
  }
});

export default router; // MUST HAVE THIS LINE