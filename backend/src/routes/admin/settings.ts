import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Settings from "../../models/Settings";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        let settings = await Settings.findOne();
        if (!settings) {
            settings = await Settings.create({});
        }
        res.json(settings);
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch settings" });
    }
});

router.post("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        let settings = await Settings.findOne();
        if (!settings) {
            settings = await Settings.create(req.body);
        } else {
            settings = await Settings.findOneAndUpdate({}, req.body, { new: true });
        }
        res.json(settings);
    } catch (e) {
        res.status(500).json({ error: "Failed to save settings" });
    }
});

export default router;
