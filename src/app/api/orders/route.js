import pool from '@/lib/db';
import { NextResponse } from 'next/server';

// POST - Place a new order
export async function POST(request) {
  const client = await pool.connect();
  
  try {
    const { userId, items, deliveryAddress, paymentMode, totalAmount } = await request.json();
    
    // Validation
    if (!userId || !items || !items.length || !deliveryAddress || !paymentMode) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    await client.query('BEGIN');
    
    // 1. Create order
    const orderResult = await client.query(
      'INSERT INTO orders (user_id, total_amount, order_status) VALUES ($1, $2, $3) RETURNING order_id',
      [userId, totalAmount, 'Pending']
    );
    const orderId = orderResult.rows[0].order_id;
    
    // 2. Insert order items
    for (const item of items) {
      await client.query(
        'INSERT INTO order_items (order_id, menu_id, quantity) VALUES ($1, $2, $3)',
        [orderId, item.menuId, item.quantity]
      );
    }
    
    // 3. Create payment entry
    const transactionId = 'TXN' + Date.now() + Math.floor(Math.random() * 1000);
    await client.query(
      'INSERT INTO payment (order_id, payment_status, payment_mode, transaction_id, amount) VALUES ($1, $2, $3, $4, $5)',
      [orderId, 'Completed', paymentMode, transactionId, totalAmount]
    );
    
    // 4. Create delivery entry
    await client.query(
      `INSERT INTO delivery (order_id, delivery_address, delivery_status, delivery_partner, estimated_time) 
       VALUES ($1, $2, $3, $4, $5)`,
      [orderId, deliveryAddress, 'Pending', 'Food Delivery Partner', 30]
    );
    
    await client.query('COMMIT');
    
    return NextResponse.json({ 
      success: true, 
      orderId: orderId,
      message: 'Order placed successfully' 
    }, { status: 201 });
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error placing order:', error);
    return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
  } finally {
    client.release();
  }
}

// GET - Fetch user orders
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }
    
    const query = `
      SELECT 
        o.order_id,
        o.order_date,
        o.total_amount,
        o.order_status,
        json_agg(json_build_object(
          'item_name', m.item_name,
          'quantity', oi.quantity,
          'price', oi.price_at_time
        )) as items,
        d.delivery_address,
        d.delivery_status,
        d.delivery_partner,
        p.payment_status,
        p.payment_mode
      FROM orders o
      JOIN order_items oi ON o.order_id = oi.order_id
      JOIN menu m ON oi.menu_id = m.menu_id
      LEFT JOIN delivery d ON o.order_id = d.order_id
      LEFT JOIN payment p ON o.order_id = p.order_id
      WHERE o.user_id = $1
      GROUP BY o.order_id, d.delivery_address, d.delivery_status, d.delivery_partner, 
               p.payment_status, p.payment_mode
      ORDER BY o.order_date DESC
    `;
    
    const result = await pool.query(query, [userId]);
    return NextResponse.json(result.rows);
    
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}