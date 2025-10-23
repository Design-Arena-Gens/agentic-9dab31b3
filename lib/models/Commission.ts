import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICommission extends Document {
  userId: string;
  orderId: string;
  amount: number;
  level: number;
  type: 'direct' | 'indirect' | 'bonus';
  status: 'pending' | 'approved' | 'paid';
  fromUserId: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommissionSchema: Schema = new Schema(
  {
    userId: {
      type: String,
      ref: 'User',
      required: true,
    },
    orderId: {
      type: String,
      ref: 'Order',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    level: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: ['direct', 'indirect', 'bonus'],
      default: 'direct',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'paid'],
      default: 'pending',
    },
    fromUserId: {
      type: String,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

CommissionSchema.index({ userId: 1 });
CommissionSchema.index({ orderId: 1 });

const Commission: Model<ICommission> = mongoose.models.Commission || mongoose.model<ICommission>('Commission', CommissionSchema);

export default Commission;
