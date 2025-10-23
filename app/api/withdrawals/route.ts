import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Withdrawal from '@/lib/models/Withdrawal';
import User from '@/lib/models/User';
import { verifyToken } from '@/lib/utils/auth';

const MIN_WITHDRAWAL = 50;

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const withdrawals = await Withdrawal.find({ userId: decoded.userId }).sort({ createdAt: -1 });

    return NextResponse.json({ success: true, withdrawals });
  } catch (error: any) {
    console.error('Withdrawals fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch withdrawals', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { amount, method, bankDetails, walletAddress } = await request.json();

    if (amount < MIN_WITHDRAWAL) {
      return NextResponse.json(
        { error: `Minimum withdrawal amount is $${MIN_WITHDRAWAL}` },
        { status: 400 }
      );
    }

    const user = await User.findOne({ affiliateId: decoded.userId });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.wallet < amount) {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
    }

    const withdrawal = new Withdrawal({
      userId: decoded.userId,
      amount,
      method,
      bankDetails,
      walletAddress,
      status: 'pending',
    });

    await withdrawal.save();

    user.wallet -= amount;
    await user.save();

    return NextResponse.json({ success: true, withdrawal });
  } catch (error: any) {
    console.error('Withdrawal creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create withdrawal', details: error.message },
      { status: 500 }
    );
  }
}
