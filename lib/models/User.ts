import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  name: string;
  phone?: string;
  affiliateId: string;
  referredBy?: string;
  role: 'user' | 'admin';
  earnings: {
    total: number;
    pending: number;
    withdrawn: number;
  };
  wallet: number;
  downline: string[];
  level: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
    },
    affiliateId: {
      type: String,
      required: true,
      unique: true,
    },
    referredBy: {
      type: String,
      ref: 'User',
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    earnings: {
      total: { type: Number, default: 0 },
      pending: { type: Number, default: 0 },
      withdrawn: { type: Number, default: 0 },
    },
    wallet: {
      type: Number,
      default: 0,
    },
    downline: [
      {
        type: String,
        ref: 'User',
      },
    ],
    level: {
      type: Number,
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ affiliateId: 1 });
UserSchema.index({ referredBy: 1 });
UserSchema.index({ email: 1 });

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
