import mongoose from 'mongoose';

const poItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitCost: { type: Number, required: true, min: 0 },
});

const purchaseOrderSchema = new mongoose.Schema(
  {
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
    items: { type: [poItemSchema], required: true },
    totalCost: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['Draft', 'Ordered', 'Received'],
      default: 'Draft',
    },
    receivedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('PurchaseOrder', purchaseOrderSchema);