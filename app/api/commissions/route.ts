import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Commission from '@/lib/models/Commission';
import { verifyToken } from '@/lib/utils/auth';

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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let query: any = { userId: decoded.userId };
    if (status) query.status = status;

    const commissions = await Commission.find(query)
      .populate('orderId')
      .populate('fromUserId')
      .sort({ createdAt: -1 });

    const summary = await Commission.aggregate([
      { $match: { userId: decoded.userId } },
      {
        $group: {
          _id: '$status',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    return NextResponse.json({
      success: true,
      commissions,
      summary,
    });
  } catch (error: any) {
    console.error('Commissions fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch commissions', details: error.message },
      { status: 500 }
    );
  }
}
