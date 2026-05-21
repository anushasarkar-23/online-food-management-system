'use client';

import { Inter } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CartProvider } from '@/context/CartContext';
import { useCart } from '@/context/CartContext';

const inter = Inter({ subsets: ['latin'] });

// Navbar component with cart count
function Navbar() {
  const pathname = usePathname();
  const { getTotalItems } = useCart();
  const itemCount = getTotalItems();

  return (
    <nav className="bg-orange-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-2xl font-bold hover:scale-105 transition-transform">
              🍔 FoodOrder
            </Link>
            <div className="hidden md:flex space-x-4">
              <Link 
                href="/" 
                className={`px-3 py-2 rounded-md hover:bg-orange-700 transition ${
                  pathname === '/' ? 'bg-orange-700' : ''
                }`}
              >
                Restaurants
              </Link>
              <Link 
                href="/orders" 
                className={`px-3 py-2 rounded-md hover:bg-orange-700 transition ${
                  pathname === '/orders' ? 'bg-orange-700' : ''
                }`}
              >
                My Orders
              </Link>
              <Link 
                href="/users" 
                className={`px-3 py-2 rounded-md hover:bg-orange-700 transition ${
                  pathname === '/users' ? 'bg-orange-700' : ''
                }`}
              >
                👥 Users
              </Link>
            </div>
          </div>
          <Link href="/cart" className="relative hover:scale-105 transition-transform">
            <span className="text-2xl">🛒</span>
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <CartProvider>
          <Navbar />
          <main className="min-h-screen bg-gray-50">
            {children}
          </main>
          <footer className="bg-gray-800 text-white py-6 mt-12">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <p>&copy; 2024 FoodOrder. All rights reserved.</p>
              <p className="text-sm text-gray-400 mt-2">Delivering happiness to your doorstep</p>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}