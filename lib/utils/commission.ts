import User from '../models/User';
import Commission from '../models/Commission';
import Product from '../models/Product';

export async function calculateAndDistributeCommissions(
  orderId: string,
  buyerUserId: string,
  productId: string,
  amount: number
) {
  try {
    const product = await Product.findById(productId);
    if (!product) return;

    const buyer = await User.findOne({ affiliateId: buyerUserId });
    if (!buyer || !buyer.referredBy) return;

    let currentReferrer: string | null | undefined = buyer.referredBy;
    let level = 1;
    const maxLevels = 5;

    while (currentReferrer && level <= maxLevels) {
      const referrer: any = await User.findOne({ affiliateId: currentReferrer });
      if (!referrer) break;

      const commissionKey = `level${level}` as keyof typeof product.commission;
      const commissionPercentage = product.commission[commissionKey] || 0;
      const commissionAmount = (amount * commissionPercentage) / 100;

      if (commissionAmount > 0) {
        const commission = new Commission({
          userId: referrer.affiliateId,
          orderId,
          amount: commissionAmount,
          level,
          type: level === 1 ? 'direct' : 'indirect',
          status: 'pending',
          fromUserId: buyerUserId,
        });

        await commission.save();

        referrer.earnings.pending += commissionAmount;
        referrer.earnings.total += commissionAmount;
        await referrer.save();
      }

      currentReferrer = referrer.referredBy || null;
      level++;
    }
  } catch (error) {
    console.error('Error calculating commissions:', error);
  }
}

export async function getNetworkTree(affiliateId: string, depth: number = 3): Promise<any> {
  try {
    const user = await User.findOne({ affiliateId }).select('-password');
    if (!user) return null;

    if (depth === 0) {
      return {
        ...user.toObject(),
        children: [],
      };
    }

    const directReferrals = await User.find({ referredBy: affiliateId }).select('-password');
    
    const children = await Promise.all(
      directReferrals.map(async (referral) => {
        return await getNetworkTree(referral.affiliateId, depth - 1);
      })
    );

    return {
      ...user.toObject(),
      children,
    };
  } catch (error) {
    console.error('Error getting network tree:', error);
    return null;
  }
}

export async function getDownlineStats(affiliateId: string) {
  try {
    const allDownline = await getAllDownline(affiliateId);
    
    const totalMembers = allDownline.length;
    const activeMembers = allDownline.filter((u: any) => u.isActive).length;
    
    const totalSales = await Commission.aggregate([
      { $match: { userId: affiliateId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    return {
      totalMembers,
      activeMembers,
      totalSales: totalSales[0]?.total || 0,
    };
  } catch (error) {
    console.error('Error getting downline stats:', error);
    return { totalMembers: 0, activeMembers: 0, totalSales: 0 };
  }
}

async function getAllDownline(affiliateId: string): Promise<any[]> {
  const directReferrals = await User.find({ referredBy: affiliateId });
  let allDownline = [...directReferrals];

  for (const referral of directReferrals) {
    const subDownline = await getAllDownline(referral.affiliateId);
    allDownline = [...allDownline, ...subDownline];
  }

  return allDownline;
}
