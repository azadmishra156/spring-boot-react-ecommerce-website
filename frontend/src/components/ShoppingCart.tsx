import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useState } from 'react';

const ShoppingCart = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { cart, loading, error, updateCartItem, removeCartItem } = useCart();
  const [updatingItemId, setUpdatingItemId] = useState<number | null>(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleHomeClick = () => {
    navigate('/dashboard');
  };

  const handleUpdateQuantity = async (itemId: number, newQuantity: number) => {
    try {
      setUpdatingItemId(itemId);
      await updateCartItem(itemId, newQuantity);
    } catch (err) {
      console.error('Failed to update quantity:', err);
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    if (window.confirm('Are you sure you want to remove this item from your cart?')) {
      try {
        setUpdatingItemId(itemId);
        await removeCartItem(itemId);
      } catch (err) {
        console.error('Failed to remove item:', err);
      } finally {
        setUpdatingItemId(null);
      }
    }
  };

  const handleProductClick = (productId: number) => {
    navigate(`/products/${productId}`);
  };

  if (loading && !cart) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b-2 border-black shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Home Button - Left */}
          <button
            onClick={handleHomeClick}
            className="w-12 h-12 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center border-2 border-black shadow-md"
            aria-label="Home"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
              />
            </svg>
          </button>

          {/* Page Title - Center */}
          <h1 className="text-2xl font-bold text-gray-800">Shopping Cart</h1>

          {/* Logout Button - Right */}
          <button
            onClick={handleLogout}
            className="px-6 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200 font-medium border-2 border-black shadow-md"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Error Message */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 mt-4">
          <div className="bg-red-100 border-2 border-red-400 text-red-700 px-4 py-3 rounded-md font-medium">
            {error}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Empty Cart State */}
        {!loading && (!cart || cart.items.length === 0) && (
          <div className="text-center py-16">
            <div className="bg-white rounded-lg border-2 border-black shadow-lg p-12">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-24 h-24 text-gray-400 mx-auto mb-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                />
              </svg>
              <p className="text-gray-600 text-xl mb-6 font-medium">Your cart is empty</p>
              <button
                onClick={handleHomeClick}
                className="px-8 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 font-medium border-2 border-black shadow-md"
              >
                Start Shopping
              </button>
            </div>
          </div>
        )}

        {/* Cart Items */}
        {cart && cart.items.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-lg border-2 border-black shadow-lg p-6"
                >
                  <div className="flex gap-6">
                    {/* Product Image */}
                    <div
                      onClick={() => handleProductClick(item.productId)}
                      className="w-32 h-32 bg-gray-200 rounded-md border-2 border-black flex-shrink-0 overflow-hidden cursor-pointer hover:opacity-75 transition-opacity"
                    >
                      {item.productImageUrl ? (
                        <img
                          src={item.productImageUrl}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className="w-12 h-12 text-gray-400"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                            />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h3
                          onClick={() => handleProductClick(item.productId)}
                          className="text-xl font-bold text-gray-800 mb-2 cursor-pointer hover:text-blue-600 transition-colors"
                        >
                          {item.productName}
                        </h3>
                        <p className="text-lg font-medium text-blue-600">
                          ${item.priceAtAddition.toFixed(2)} each
                        </p>
                      </div>

                      {/* Quantity Controls and Remove Button */}
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-3">
                          <span className="text-sm text-gray-600 font-medium">Quantity:</span>
                          <div className="flex items-center border-2 border-black rounded-md">
                            <button
                              onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1 || updatingItemId === item.id}
                              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 transition-colors border-r-2 border-black font-bold"
                            >
                              -
                            </button>
                            <span className="px-4 py-1 font-medium">{item.quantity}</span>
                            <button
                              onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                              disabled={updatingItemId === item.id}
                              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 transition-colors border-l-2 border-black font-bold"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={updatingItemId === item.id}
                          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-gray-400 transition-colors duration-200 font-medium border-2 border-black shadow-md"
                        >
                          {updatingItemId === item.id ? 'Removing...' : 'Remove'}
                        </button>
                      </div>

                      {/* Subtotal */}
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <p className="text-right">
                          <span className="text-gray-600">Subtotal: </span>
                          <span className="text-xl font-bold text-gray-800">
                            ${item.subtotal.toFixed(2)}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cart Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg border-2 border-black shadow-lg p-6 sticky top-24">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Cart Summary</h2>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Total Items:</span>
                    <span className="font-medium">{cart.totalItems}</span>
                  </div>

                  <div className="border-t-2 border-gray-200 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-bold text-gray-800">Total:</span>
                      <span className="text-3xl font-bold text-blue-600">
                        ${cart.totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  className="w-full px-6 py-4 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200 font-bold text-lg border-2 border-black shadow-md"
                  onClick={() => navigate('/checkout')}
                >
                  Proceed to Checkout
                </button>

                <button
                  onClick={handleHomeClick}
                  className="w-full mt-3 px-6 py-3 bg-white text-blue-600 rounded-md hover:bg-gray-50 transition-colors duration-200 font-medium border-2 border-blue-600"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ShoppingCart;
