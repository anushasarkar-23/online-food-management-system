import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  // Log the connection config (without showing full password)
  console.log('Testing database connection...');
  
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() as time, current_database() as database');
    client.release();
    
    return NextResponse.json({
      success: true,
      message: 'Database connected!',
      database: result.rows[0].database,
      time: result.rows[0].time
    });
  } catch (error) {
    console.error('Connection error:', error.message);
    return NextResponse.json({
      success: false,
      error: error.message,
      hint: 'Check if password in .env.local is correct'
    }, { status: 500 });
  }
}