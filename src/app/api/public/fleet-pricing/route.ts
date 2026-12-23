import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { vehicles } from '@/data/catalog';

export const dynamic = 'force-dynamic';

// Only fields already displayed on the public home and fleet pages.
// Keep catalogue examples distinct from database-backed listings.
export async function GET() {
  const headers = {
    'Access-Control-Allow-Origin': 'https://gozoufeng.com',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  };
  try {
    const published = await db.vehicle.findMany({
      where: { isPublished: true, isFeatured: true, isAvailable: true, deletedAt: null },
      select: { slug: true, name: true, passengerCapacity: true, luggageCapacity: true, baseFare: true },
      orderBy: [{ displayOrder: 'asc' }, { slug: 'asc' }]
    });
    return NextResponse.json({
      version: 1, currency: 'TWD',
      published: published.map(v => ({
        slug: v.slug, name: v.name, seats: v.passengerCapacity,
        luggage: v.luggageCapacity, basePrice: Number(v.baseFare)
      })),
      catalog: vehicles.filter(v => v.available).map(({slug,name,seats,luggage,basePrice}) =>
        ({slug,name,seats,luggage,basePrice}))
    }, {headers});
  } catch {
    return NextResponse.json({error: 'Fleet pricing unavailable'}, {status: 503, headers});
  }
}
