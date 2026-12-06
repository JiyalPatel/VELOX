import mongoose from 'mongoose';

const qrDesignSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    linkId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Link',
      required: true,
      index: true,
    },
    name: {
      type: String,
      default: 'Untitled QR',
      trim: true,
      maxlength: 100,
    },
    designConfig: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

qrDesignSchema.index({ userId: 1, createdAt: -1 });

const QRDesign = mongoose.model('QRDesign', qrDesignSchema);

export default QRDesign;
