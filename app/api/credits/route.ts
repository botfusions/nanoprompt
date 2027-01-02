import { NextRequest, NextResponse } from 'next/server';
import { GENERATOR_ENABLED } from '@/src/lib/flags';
import { getOrCreateCreditBalance, checkAndRefillDaily } from '@/src/lib/credits';

export async function GET(request: NextRequest) {
  if (!GENERATOR_ENABLED) {
    return NextResponse.json({ error: 'Bu özellik şu an kapalı' }, { status: 503 });
  }

  try {
    const userId = request.nextUrl.searchParams.get('userId');
    if (!userId) {
      return NextResponse.json({ error: 'userId zorunlu' }, { status: 400 });
    }

    const balance = await checkAndRefillDaily(userId);

    return NextResponse.json(balance);
  } catch (error) {
    console.error('Credits fetch error:', error);
    return NextResponse.json({ error: 'Krediler yüklenemedi' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!GENERATOR_ENABLED) {
    return NextResponse.json({ error: 'Bu özellik şu an kapalı' }, { status: 503 });
  }

  try {
    const { userId } = await request.json();
    if (!userId) {
      return NextResponse.json({ error: 'userId zorunlu' }, { status: 400 });
    }

    const balance = await checkAndRefillDaily(userId);

    return NextResponse.json(balance);
  } catch (error) {
    console.error('Credits refill error:', error);
    return NextResponse.json({ error: 'Kredi dolumu başarısız' }, { status: 500 });
  }
}
