'use client';
//menu page
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';

export default function RestaurantMenu() {
  const [menu, setMenu] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { addToCart } = useCart();
  const { id } = useParams();
  const router = useRouter();

  useEffect(() => {
    if (id) {
      fetchMenu();
      fetchRestaurant();
    }
  }, [id]);

  const fetchMenu = async () => {
    try {
      const response = await fetch(`/api/menu/${id}`);
      const data = await response.json();
      setMenu(data);
    } catch (error) {
      console.error('Error fetching menu:', error);
    }
  };

  const fetchRestaurant = async () => {
    try {
      const response = await fetch('/api/restaurants');
      const data = await response.json();
      const found = data.find(r => r.restaurant_id === parseInt(id));
      setRestaurant(found);
    } catch (error) {
      console.error('Error fetching restaurant:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (item) => {
    addToCart({
      id: item.menu_id,
      name: item.item_name,
      price: parseFloat(item.price),
      restaurantId: parseInt(id),
      restaurantName: restaurant?.restaurant_name
    });
  };

  // Get unique categories
  const categories = ['All', ...new Set(menu.map(item => item.category))];
  
  // Filter menu by category
  const filteredMenu = selectedCategory === 'All' 
    ? menu 
    : menu.filter(item => item.category === selectedCategory);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="text-4xl mb-4">🍽️</div>
          <div className="text-gray-500 text-lg">Loading menu...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Restaurant Header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h1 className="text-3xl font-bold text-gray-800">{restaurant?.restaurant_name}</h1>
        <p className="text-gray-600 mt-2">📍 {restaurant?.location}</p>
        <p className="text-gray-500">📞 {restaurant?.phone}</p>
        <div className="mt-2 flex items-center">
          <span className="text-yellow-500">⭐</span>
          <span className="text-gray-700 ml-1">{restaurant?.rating} / 5</span>
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-6 overflow-x-auto">
        <div className="flex space-x-2 pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
                selectedCategory === category
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Items Grid */}
      {filteredMenu.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No items found in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMenu.map((item) => (
            <div key={item.menu_id} className="card p-6">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{item.item_name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{item.category}</p>
                </div>
                <span className="text-orange-600 font-bold text-xl">
                  ₹{parseFloat(item.price).toFixed(2)}
                </span>
              </div>
              <button
                onClick={() => handleAddToCart(item)}
                className="w-full btn-primary mt-4"
              >
                Add to Cart 🛒
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}