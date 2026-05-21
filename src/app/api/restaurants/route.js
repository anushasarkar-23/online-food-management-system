import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT * FROM restaurant ORDER BY restaurant_id');
    client.release();
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    return NextResponse.json([], { status: 200 });
  }
}