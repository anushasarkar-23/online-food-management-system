import pool from '@/lib/db';
import { NextResponse } from 'next/server';

// UPDATE - Update order status
export async function PUT(request, { params }) {
  try {
    const { orderId } = await params;
    const { order_status } = await request.json();
    
    const client = await pool.connect();
    
    // Update order status
    const result = await client.query(
      'UPDATE orders SET order_status = $1, updated_at = CURRENT_TIMESTAMP WHERE order_id = $2 RETURNING *',
      [order_status, orderId]
    );
    
    client.release();
    
    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    
    return NextResponse.json({ 
      success: true, 
      order: result.rows[0],
      message: 'Order status updated successfully' 
    });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}

// DELETE - Delete order
export async function DELETE(request, { params }) {
  const client = await pool.connect();
  
  try {
    const { orderId } = await params;
    
    await client.query('BEGIN');
    
    // Delete in correct order
    await client.query('DELETE FROM order_items WHERE order_id = $1', [orderId]);
    await client.query('DELETE FROM delivery WHERE order_id = $1', [orderId]);
    await client.query('DELETE FROM payment WHERE order_id = $1', [orderId]);
    await client.query('DELETE FROM orders WHERE order_id = $1', [orderId]);
    
    await client.query('COMMIT');
    
    return NextResponse.json({ 
      success: true, 
      message: 'Order deleted successfully' 
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error deleting order:', error);
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 });
  } finally {
    client.release();
  }
}