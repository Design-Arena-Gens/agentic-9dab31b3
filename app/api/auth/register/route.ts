import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';
import { hashPassword, generateToken, generateAffiliateId } from '@/lib/utils/auth';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();

    const { email, password, name, phone, referralCode } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }

    let referredBy = null;
    if (referralCode) {
      const referrer = await User.findOne({ affiliateId: referralCode });
      if (referrer) {
        referredBy = referrer.affiliateId;
      }
    }

    const hashedPassword = await hashPassword(password);
    const affiliateId = generateAffiliateId();

    const user = new User({
      email,
      password: hashedPassword,
      name,
      phone,
      affiliateId,
      referredBy,
    });

    await user.save();

    if (referredBy) {
      const referrer = await User.findOne({ affiliateId: referredBy });
      if (referrer) {
        referrer.downline.push(user.affiliateId);
        await referrer.save();
      }
    }

    const token = generateToken(user.affiliateId, user.email, user.role);

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.affiliateId,
        email: user.email,
        name: user.name,
        affiliateId: user.affiliateId,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Registration failed', details: error.message },
      { status: 500 }
    );
  }
}
