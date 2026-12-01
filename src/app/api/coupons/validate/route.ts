import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const { code, amount } = await req.json();

    if (!code || !amount) {
      return NextResponse.json({ error: 'Coupon code and booking amount required' }, { status: 400 });
    }

    const db = getDb();
    const coupon = db.prepare(`
      SELECT code, discount_percent, max_discount, min_booking_amount, valid_until, is_active, description
      FROM coupons
      WHERE UPPER(code) = UPPER(?) AND is_active = 1
    `).get(code.trim()) as any;

    if (!coupon) {
      return NextResponse.json({ error: 'Invalid or expired coupon code' }, { status: 404 });
    }

    if (amount < coupon.min_booking_amount) {
      return NextResponse.json(
        { error: `Minimum booking value for ${coupon.code} is ₹${coupon.min_booking_amount}` },
        { status: 400 }
      );
    }

    const calculatedDiscount = Math.round((amount * coupon.discount_percent) / 100);
    const finalDiscount = Math.min(calculatedDiscount, coupon.max_discount);
    const finalAmount = Math.max(0, amount - finalDiscount);

    return NextResponse.json({
      success: true,
      code: coupon.code,
      discountPercent: coupon.discount_percent,
      discountAmount: finalDiscount,
      finalAmount,
      message: `Coupon applied! You saved ₹${finalDiscount}`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

