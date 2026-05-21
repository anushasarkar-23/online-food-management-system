import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    // IMPORTANT: Await the params Promise
    const { restaurantId } = await params;
    
    const client = await pool.connect();
    const result = await client.query(
      'SELECT * FROM menu WHERE restaurant_id = $1 ORDER BY category, price',
      [restaurantId]
    );
    client.release();
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching menu:', error);
    return NextResponse.json([], { status: 200 });
  }
}