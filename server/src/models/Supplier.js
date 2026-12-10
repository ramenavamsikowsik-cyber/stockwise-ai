import mongoose from 'mongoose';

const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    contactPerson: { type: String, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    address: { type: String, trim: true },
    leadTimeDays: { type: Number, default: 3, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Supplier', supplierSchema);