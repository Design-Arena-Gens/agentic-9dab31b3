import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IWithdrawal extends Document {
  userId: string;
  amount: number;
  method: 'bank' | 'wallet';
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  bankDetails?: {
    accountNumber: string;
    accountName: string;
    bankName: string;
    ifscCode?: string;
  };
  walletAddress?: string;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const WithdrawalSchema: Schema = new Schema(
  {
    userId: {
      type: String,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    method: {
      type: String,
      enum: ['bank', 'wallet'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'completed'],
      default: 'pending',
    },
    bankDetails: {
      accountNumber: String,
      accountName: String,
      bankName: String,
      ifscCode: String,
    },
    walletAddress: {
      type: String,
    },
    adminNotes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

WithdrawalSchema.index({ userId: 1 });
WithdrawalSchema.index({ status: 1 });

const Withdrawal: Model<IWithdrawal> = mongoose.models.Withdrawal || mongoose.model<IWithdrawal>('Withdrawal', WithdrawalSchema);

export default Withdrawal;
