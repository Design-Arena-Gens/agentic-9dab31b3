import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Withdrawal from '@/lib/models/Withdrawal';
import User from '@/lib/models/User';
import { verifyToken } from '@/lib/utils/auth';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let query: any = {};
    if (status) query.status = status;

    const withdrawals = await Withdrawal.find(query)
      .populate('userId')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, withdrawals });
  } catch (error: any) {
    console.error('Admin withdrawals fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch withdrawals', details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    await dbConnect();

    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { withdrawalId, status, adminNotes } = await request.json();

    const withdrawal = await Withdrawal.findById(withdrawalId);
    if (!withdrawal) {
      return NextResponse.json({ error: 'Withdrawal not found' }, { status: 404 });
    }

    if (status === 'rejected' && withdrawal.status === 'pending') {
      const user = await User.findOne({ affiliateId: withdrawal.userId });
      if (user) {
        user.wallet += withdrawal.amount;
        await user.save();
      }
    }

    withdrawal.status = status;
    if (adminNotes) withdrawal.adminNotes = adminNotes;
    await withdrawal.save();

    return NextResponse.json({ success: true, withdrawal });
  } catch (error: any) {
    console.error('Withdrawal update error:', error);
    return NextResponse.json(
      { error: 'Failed to update withdrawal', details: error.message },
      { status: 500 }
    );
  }
}
