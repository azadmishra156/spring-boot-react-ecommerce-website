import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import orderService from '../services/order.service';
import { OrderStatus } from '../types/order.types';
import type { OrderResponse } from '../types/order.types';

const OrderDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Check if redirected from successful checkout
  const orderConfirmed = location.state?.orderConfirmed;
  const orderNumber = location.state?.orderNumber;

  useEffect(() => {
    if (orderConfirmed) {
      setShowSuccessMessage(true);
      // Clear success message after 5 seconds
      const timer = setTimeout(() => setShowSuccessMessage(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [orderConfirmed]);

  useEffect(() => {
    if (id) {
      loadOrder(parseInt(id));
    }
  }, [id]);

  const loadOrder = async (orderId: number) => {
    try {
      setLoading(true);
      setError(null);
      const orderData = await orderService.getOrderById(orderId);
      setOrder(orderData);
    } catch (err: any) {
      console.error('Failed to load order:', err);
      if (err.response?.status === 404) {
        setError('Order not found or you do not have permission to view it.');
      } else {
        setError(err.response?.data?.message || 'Failed to load order. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusBadgeClass = (status: OrderStatus): string => {
    const baseClass = 'px-4 py-2 rounded-md font-bold border-2 border-black';
    switch (status) {
      case OrderStatus.PENDING:
        return `${baseClass} bg-yellow-400 text-black`;
      case OrderStatus.PROCESSING:
        return `${baseClass} bg-blue-500 text-white`;
      case OrderStatus.SHIPPED:
        return `${baseClass} bg-purple-500 text-white`;
      case OrderStatus.DELIVERED:
        return `${baseClass} bg-green-500 text-white`;
      case OrderStatus.CANCELLED:
        return `${baseClass} bg-red-500 text-white`;
      default:
        return `${baseClass} bg-gray-500 text-white`;
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-100">
        <header className="bg-white border-b-2 border-black shadow-lg sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <button
              onClick={() => navigate('/orders')}
              className="w-12 h-12 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center border-2 border-black shadow-md"
              aria-label="Back to Orders"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
            </button>
            <h1 className="text-2xl font-bold text-gray-800">Order Details</h1>
            <button
              onClick={handleLogout}
              className="px-6 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200 font-medium border-2 border-black shadow-md"
            >
              Logout
            </button>
          </div>
        </header>
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="bg-red-100 border-2 border-red-400 text-red-700 px-6 py-4 rounded-md font-medium text-center">
            {error || 'Order not found'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b-2 border-black shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Back to Orders */}
          <button
            onClick={() => navigate('/orders')}
            className="w-12 h-12 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center border-2 border-black shadow-md"
            aria-label="Back to Orders"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
          </button>

          {/* Page Title */}
          <h1 className="text-2xl font-bold text-gray-800">Order Details</h1>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="px-6 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200 font-medium border-2 border-black shadow-md"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Success Message */}
      {showSuccessMessage && orderConfirmed && (
        <div className="max-w-4xl mx-auto px-4 mt-4">
          <div className="bg-green-100 border-2 border-green-600 text-green-800 px-6 py-4 rounded-md font-medium">
            <p className="font-bold mb-1">🎉 Order Placed Successfully!</p>
            <p className="text-sm">
              Your order {orderNumber} has been confirmed. A confirmation email has been sent to your email address.
            </p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Order Header */}
        <div className="bg-white rounded-lg border-2 border-black shadow-lg p-8 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                Order #{order.orderNumber}
              </h2>
              <p className="text-gray-600">
                <span className="font-medium">Placed:</span> {formatDate(order.orderedAt)}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Last Updated:</span> {formatDate(order.updatedAt)}
              </p>
            </div>
            <div>
              <span className={getStatusBadgeClass(order.status)}>
                {order.status}
              </span>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="bg-white rounded-lg border-2 border-black shadow-lg p-8 mb-6">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Order Items</h3>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-6 pb-4 border-b-2 border-gray-200 last:border-b-0"
              >
                {/* Product Image */}
                <div
                  onClick={() => navigate(`/products/${item.productId}`)}
                  className="w-24 h-24 bg-gray-200 rounded-md border-2 border-black flex-shrink-0 overflow-hidden cursor-pointer hover:opacity-75 transition-opacity"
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
                <div className="flex-1">
                  <h4
                    onClick={() => navigate(`/products/${item.productId}`)}
                    className="text-xl font-bold text-gray-800 mb-2 cursor-pointer hover:text-blue-600 transition-colors"
                  >
                    {item.productName}
                  </h4>
                  <div className="space-y-1">
                    <p className="text-gray-600">
                      <span className="font-medium">Price:</span> ${item.priceAtPurchase.toFixed(2)}
                    </p>
                    <p className="text-gray-600">
                      <span className="font-medium">Quantity:</span> {item.quantity}
                    </p>
                    <p className="text-lg font-bold text-blue-600">
                      Subtotal: ${item.subtotal.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-lg border-2 border-black shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between text-gray-600">
              <span className="font-medium">Total Items:</span>
              <span className="font-bold">{order.items.length}</span>
            </div>
            <div className="border-t-2 border-gray-200 pt-3">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-gray-800">Total Amount:</span>
                <span className="text-4xl font-bold text-blue-600">
                  ${order.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 pt-6 border-t-2 border-gray-200 flex gap-4">
            <button
              onClick={() => navigate('/orders')}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 font-medium border-2 border-black shadow-md"
            >
              Back to Orders
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 px-6 py-3 bg-white text-blue-600 rounded-md hover:bg-gray-50 transition-colors duration-200 font-medium border-2 border-blue-600"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default OrderDetails;
