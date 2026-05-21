'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [loading, setLoading] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      console.log('Users API response:', data); // Debug log
      
      if (Array.isArray(data)) {
        setUsers(data);
        if (data.length > 0) {
          setSelectedUser(data[0].user_id.toString());
        }
      } else {
        console.error('Users API did not return array:', data);
        setUsers([]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to load users');
    }
  };

  const fetchOrders = async () => {
    if (!selectedUser) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/orders?userId=${selectedUser}`);
      const data = await response.json();
      console.log('Orders API response:', data); // Debug log
      
      if (Array.isArray(data)) {
        setOrders(data);
      } else {
        console.error('Orders API did not return array:', data);
        setOrders([]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedUser) {
      fetchOrders();
    }
  }, [selectedUser]);

  // UPDATE Order Status
  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_status: newStatus }),
      });
      
      if (response.ok) {
        alert(`Order #${orderId} status updated to ${newStatus}`);
        fetchOrders();
      } else {
        const error = await response.json();
        alert('Failed to update order status: ' + error.error);
      }
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Error updating order');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // UPDATE Delivery Status
  const updateDeliveryStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`/api/delivery/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delivery_status: newStatus }),
      });
      
      if (response.ok) {
        alert(`Delivery status updated for Order #${orderId}`);
        fetchOrders();
      } else {
        alert('Failed to update delivery status');
      }
    } catch (error) {
      console.error('Error updating delivery:', error);
      alert('Error updating delivery');
    }
  };

  // DELETE Order
  const deleteOrder = async (orderId) => {
    if (confirm(`Are you sure you want to delete Order #${orderId}? This action cannot be undone.`)) {
      try {
        const response = await fetch(`/api/orders/${orderId}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          alert(`Order #${orderId} deleted successfully`);
          fetchOrders();
        } else {
          alert('Failed to delete order');
        }
      } catch (error) {
        console.error('Error deleting order:', error);
        alert('Error deleting order');
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Confirmed': 'bg-blue-100 text-blue-800',
      'Preparing': 'bg-purple-100 text-purple-800',
      'Out for Delivery': 'bg-indigo-100 text-indigo-800',
      'Delivered': 'bg-green-100 text-green-800',
      'Cancelled': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const statusOptions = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
  const deliveryOptions = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <p>Error: {error}</p>
          <button onClick={() => window.location.reload()} className="mt-2 bg-red-500 text-white px-4 py-1 rounded">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Order Management</h1>
        <Link href="/" className="btn-primary">
          + Place New Order
        </Link>
      </div>
      
      {/* User Selector */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Customer
        </label>
        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
          className="input-field max-w-md"
        >
          {users.length === 0 ? (
            <option value="">No users found. Please add a user first.</option>
          ) : (
            users.map((user) => (
              <option key={user.user_id} value={user.user_id}>
                {user.name} - {user.email}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="text-4xl mb-4">📦</div>
            <div className="text-gray-500">Loading orders...</div>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow-md">
          <div className="text-6xl mb-4">🍽️</div>
          <p className="text-gray-600 mb-4">No orders found for this user.</p>
          <Link href="/" className="btn-primary inline-block">
            Place an Order
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.order_id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
              <div className="p-6">
                <div className="flex flex-wrap justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center space-x-3">
                      <h2 className="text-xl font-semibold text-gray-800">
                        Order #{order.order_id}
                      </h2>
                      <select
                        value={order.order_status}
                        onChange={(e) => updateOrderStatus(order.order_id, e.target.value)}
                        disabled={updatingOrderId === order.order_id}
                        className="px-3 py-1 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                      >
                        {statusOptions.map(status => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(order.order_date).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-orange-600">
                      ₹{parseFloat(order.total_amount).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500">{order.payment_mode}</p>
                  </div>
                </div>

                {/* Order Items */}
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="font-semibold text-gray-800 mb-2">Items Ordered:</h3>
                  <div className="space-y-2">
                    {order.items && order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          • {item.item_name} x{item.quantity}
                        </span>
                        <span className="font-semibold">₹{(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery and Payment Info */}
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="font-semibold text-gray-700">Delivery Address:</span>
                      <p className="text-gray-600 text-sm mt-1">{order.delivery_address}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700">Delivery Status:</span>
                      <div className="flex items-center space-x-2 mt-1">
                        <select
                          value={order.delivery_status || 'Pending'}
                          onChange={(e) => updateDeliveryStatus(order.order_id, e.target.value)}
                          className="px-2 py-1 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          {deliveryOptions.map(status => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700">Payment Method:</span>
                      <p className="text-gray-600 text-sm mt-1">{order.payment_mode}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-700">Payment Status:</span>
                      <p className={`text-sm mt-1 font-medium ${order.payment_status === 'Completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                        {order.payment_status || 'Pending'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Delete Button */}
                <div className="border-t border-gray-200 pt-4 mt-4 flex justify-end">
                  <button
                    onClick={() => deleteOrder(order.order_id)}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition flex items-center space-x-2"
                  >
                    <span>🗑️</span>
                    <span>Delete Order</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}