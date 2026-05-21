import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function DELETE(request, { params }) {
  const client = await pool.connect();
  
  try {
    const { userId } = await params;
    
    await client.query('BEGIN');
    
    // Delete all related data first
    await client.query(`
      DELETE FROM order_items WHERE order_id IN (SELECT order_id FROM orders WHERE user_id = $1)
    `, [userId]);
    await client.query(`
      DELETE FROM delivery WHERE order_id IN (SELECT order_id FROM orders WHERE user_id = $1)
    `, [userId]);
    await client.query(`
      DELETE FROM payment WHERE order_id IN (SELECT order_id FROM orders WHERE user_id = $1)
    `, [userId]);
    await client.query('DELETE FROM orders WHERE user_id = $1', [userId]);
    await client.query('DELETE FROM users WHERE user_id = $1', [userId]);
    
    await client.query('COMMIT');
    
    return NextResponse.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  } finally {
    client.release();
  }
}