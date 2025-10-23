import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { verifyToken } from '@/lib/utils/auth';
import { getNetworkTree, getDownlineStats } from '@/lib/utils/commission';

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
    const depth = parseInt(searchParams.get('depth') || '3');

    const networkTree = await getNetworkTree(decoded.userId, depth);
    const stats = await getDownlineStats(decoded.userId);

    return NextResponse.json({
      success: true,
      network: networkTree,
      stats,
    });
  } catch (error: any) {
    console.error('Network fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch network', details: error.message },
      { status: 500 }
    );
  }
}
