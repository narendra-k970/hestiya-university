import crypto from 'crypto';
import prisma from '@/lib/prisma';

// Safe character set for readable referral codes (no 0/O, 1/I/L)
const CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

/**
 * Generate a clean, human-readable referral code like HEST-7K2M9P
 */
export function generateReferralCode(prefix: string = 'HEST'): string {
  let randomPart = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    randomPart += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  }
  return `${prefix}-${randomPart}`;
}

/**
 * Ensure a user has a referral code; if not, generate a unique one and save it.
 */
export async function ensureUserReferralCode(userId: string, customPrefix?: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, referralCode: true },
  });

  if (user?.referralCode) {
    return user.referralCode;
  }

  // Try generating until unique
  let code = generateReferralCode(customPrefix);
  let attempts = 0;
  while (attempts < 5) {
    const existing = await prisma.user.findUnique({
      where: { referralCode: code },
      select: { id: true },
    });
    if (!existing) break;
    code = generateReferralCode(customPrefix);
    attempts++;
  }

  await prisma.user.update({
    where: { id: userId },
    data: { referralCode: code },
  });

  return code;
}

export const REFERRAL_DISCOUNT_PERCENT = 10.0; // 10% discount for newly enrolled student
export const REFERRER_REWARD_AMOUNT = 500.0;    // ₹500 reward credit for the referrer

/**
 * Process a referral when a new user signs up or enrolls.
 * Links referredById, grants 10% discount to new user, and rewards the referrer with ₹500 credits.
 */
export async function linkReferral({
  newUserId,
  rawReferralCode,
}: {
  newUserId: string;
  rawReferralCode?: string | null;
}) {
  if (!rawReferralCode || !newUserId) return null;

  const cleanCode = rawReferralCode.trim().toUpperCase();
  if (!cleanCode) return null;

  try {
    // 1. Find referrer with this code
    const referrer = await prisma.user.findFirst({
      where: {
        referralCode: {
          equals: cleanCode,
          mode: 'insensitive',
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        referralCode: true,
      },
    });

    if (!referrer || referrer.id === newUserId) {
      // Cannot refer self or referrer doesn't exist
      return null;
    }

    // 2. Check if this student already received a referral
    const existingReferral = await prisma.referral.findUnique({
      where: { referredUserId: newUserId },
    });

    if (!existingReferral) {
      // 3. Link new user to referrer and grant 10% discount
      await prisma.user.update({
        where: { id: newUserId },
        data: {
          referredById: referrer.id,
          referralDiscountPercent: REFERRAL_DISCOUNT_PERCENT,
        },
      });

      // 4. Reward the referrer with ₹500 reward balance
      await prisma.user.update({
        where: { id: referrer.id },
        data: {
          rewardBalance: {
            increment: REFERRER_REWARD_AMOUNT,
          },
        },
      });

      // 5. Create Referral tracking record with discount and reward details
      const referral = await prisma.referral.create({
        data: {
          referrerId: referrer.id,
          referredUserId: newUserId,
          code: cleanCode,
          status: 'COMPLETED',
          discountPercent: REFERRAL_DISCOUNT_PERCENT,
          referrerReward: REFERRER_REWARD_AMOUNT,
        },
      });

      return {
        referral,
        discountPercent: REFERRAL_DISCOUNT_PERCENT,
        referrerReward: REFERRER_REWARD_AMOUNT,
        referrer: {
          name: referrer.name,
          email: referrer.email,
        },
      };
    }

    return null;
  } catch (err) {
    console.error('Error linking referral:', err);
    return null;
  }
}
