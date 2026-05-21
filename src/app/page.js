'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const response = await fetch('/api/restaurants');
      const data = await response.json();
      setRestaurants(data);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRestaurants = restaurants.filter(restaurant =>
    restaurant.restaurant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    restaurant.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="text-4xl mb-4">🍕</div>
          <div className="text-gray-500 text-lg">Loading delicious restaurants...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-8 mb-8 text-white">
        <h1 className="text-4xl font-bold mb-2">Hungry?</h1>
        <p className="text-xl mb-4">Order food from the best restaurants in your city</p>
        <div className="max-w-md">
          <input
            type="text"
            placeholder="Search restaurants or locations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
        </div>
      </div>

      {/* Restaurants Grid */}
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Our Restaurants</h2>
      {filteredRestaurants.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No restaurants found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((restaurant) => (
            <Link href={`/restaurant/${restaurant.restaurant_id}`} key={restaurant.restaurant_id}>
              <div className="card cursor-pointer group">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-semibold text-gray-800 group-hover:text-orange-600 transition">
                      {restaurant.restaurant_name}
                    </h3>
                    <div className="flex items-center bg-green-100 px-2 py-1 rounded">
                      <span className="text-green-700 text-sm">⭐ {restaurant.rating}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 mb-2">📍 {restaurant.location}</p>
                  <p className="text-gray-500 text-sm">📞 {restaurant.phone}</p>
                  <div className="mt-4">
                    <span className="text-orange-600 text-sm font-semibold group-hover:underline">
                      View Menu →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}