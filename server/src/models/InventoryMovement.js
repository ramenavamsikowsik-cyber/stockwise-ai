import mongoose from 'mongoose';

const inventoryMovementSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    type: { type: String, enum: ['stock-in', 'stock-out', 'adjustment'], required: true },
    quantity: { type: Number, required: true },
    reason: { type: String, required: true, trim: true },
    reference: { type: String, trim: true },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model('InventoryMovement', inventoryMovementSchema);