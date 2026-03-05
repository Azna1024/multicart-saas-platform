import mongoose from "mongoose";

const withdrawalSchema = new mongoose.Schema({
    vendorName: { type: String, required: true },
    amount: { type: Number, required: true },
    commission: { type: Number, required: true },
    net: { type: Number, required: true },
    status: { type: String, default: "Requested" },
    date: { type: Date, default: Date.now }
});

export default mongoose.models.Withdrawal || mongoose.model("Withdrawal", withdrawalSchema);
