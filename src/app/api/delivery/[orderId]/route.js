import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function PUT(request, { params }) {
  try {
    const { orderId } = await params;
    const { delivery_status, delivery_partner } = await request.json();
    
    const client = await pool.connect();
    
    const result = await client.query(
      `UPDATE delivery 
       SET delivery_status = $1, 
           delivery_partner = COALESCE($2, delivery_partner),
           updated_at = CURRENT_TIMESTAMP 
       WHERE order_id = $3 
       RETURNING *`,
      [delivery_status, delivery_partner, orderId]
    );
    
    client.release();
    
    return NextResponse.json({ 
      success: true, 
      delivery: result.rows[0],
      message: 'Delivery status updated' 
    });
  } catch (error) {
    console.error('Error updating delivery:', error);
    return NextResponse.json({ error: 'Failed to update delivery' }, { status: 500 });
  }
}