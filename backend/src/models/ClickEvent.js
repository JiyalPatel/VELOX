import mongoose from 'mongoose';

const clickEventSchema = new mongoose.Schema(
  {
    linkId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Link',
      required: true,
      index: true,
    },
    clickedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    deviceType: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet', 'other'],
      default: 'desktop',
    },
    browser: {
      type: String,
      default: 'Unknown',
      trim: true,
    },
    referrer: {
      type: String,
      default: 'Direct',
      trim: true,
    },
    country: {
      type: String,
      default: 'Unknown',
      trim: true,
    },
  },
  {
    versionKey: false,
  }
);

clickEventSchema.index({ linkId: 1, clickedAt: -1 });

const ClickEvent = mongoose.model('ClickEvent', clickEventSchema);

export default ClickEvent;
