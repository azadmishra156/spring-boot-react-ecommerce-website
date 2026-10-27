import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import orderService from '../services/order.service';
import type { CheckoutRequest } from '../types/order.types';

const Checkout = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { cart, loading: cartLoading } = useCart();

  const [formData, setFormData] = useState<CheckoutRequest>({
    cardNumber: '',
    cardHolderName: '',
    expiryDate: '',
    cvv: ''
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutRequest, string>>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (errors[name as keyof CheckoutRequest]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
    setApiError(null);
  };

  const fillExampleCardDetails = () => {
    setFormData({
      cardNumber: '4532015112830366',
      cardHolderName: 'John Doe',
      expiryDate: '12/25',
      cvv: '123'
    });
    setErrors({});
    setApiError(null);
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CheckoutRequest, string>> = {};

    // Card number validation (16 digits)
    if (!formData.cardNumber.trim()) {
      newErrors.cardNumber = 'Card number is required';
    } else if (!/^\d{16}$/.test(formData.cardNumber.replace(/\s/g, ''))) {
      newErrors.cardNumber = 'Card number must be 16 digits';
    }

    // Cardholder name validation
    if (!formData.cardHolderName.trim()) {
      newErrors.cardHolderName = 'Cardholder name is required';
    }

    // Expiry date validation (MM/YY)
    if (!formData.expiryDate.trim()) {
      newErrors.expiryDate = 'Expiry date is required';
    } else if (!/^\d{2}\/\d{2}$/.test(formData.expiryDate)) {
      newErrors.expiryDate = 'Format must be MM/YY';
    } else {
      const [month, year] = formData.expiryDate.split('/').map(Number);
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear() % 100; // Last 2 digits
      const currentMonth = currentDate.getMonth() + 1;

      if (month < 1 || month > 12) {
        newErrors.expiryDate = 'Invalid month';
      } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
        newErrors.expiryDate = 'Card is expired';
      }
    }

    // CVV validation (3-4 digits)
    if (!formData.cvv.trim()) {
      newErrors.cvv = 'CVV is required';
    } else if (!/^\d{3,4}$/.test(formData.cvv)) {
      newErrors.cvv = 'CVV must be 3 or 4 digits';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!validateForm()) {
      return;
    }

    setIsProcessing(true);

    try {
      const order = await orderService.checkout(formData);

      // Clear sensitive data
      setFormData({
        cardNumber: '',
        cardHolderName: '',
        expiryDate: '',
        cvv: ''
      });

      // Navigate to order details with success message
      navigate(`/orders/${order.id}`, {
        state: { orderConfirmed: true, orderNumber: order.orderNumber }
      });
    } catch (error: any) {
      console.error('Checkout failed:', error);

      if (error.response?.status === 409) {
        // Insufficient stock
        setApiError(error.response.data?.message || 'Insufficient stock for one or more items');
      } else if (error.response?.status === 400) {
        // Payment validation error
        setApiError(error.response.data?.message || 'Invalid payment details');
      } else if (error.response?.data?.message) {
        setApiError(error.response.data.message);
      } else {
        setApiError('Checkout failed. Please try again.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (cartLoading || !cart) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading checkout...</p>
        </div>
      </div>
    );
  }

  // Redirect if cart is empty
  if (cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white border-b-2 border-black shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Back to Cart */}
          <button
            onClick={() => navigate('/cart')}
            className="w-12 h-12 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center border-2 border-black shadow-md"
            aria-label="Back to Cart"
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
          <h1 className="text-2xl font-bold text-gray-800">Checkout</h1>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="px-6 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors duration-200 font-medium border-2 border-black shadow-md"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* API Error Message */}
        {apiError && (
          <div className="mb-6 bg-red-100 border-2 border-red-400 text-red-700 px-4 py-3 rounded-md font-medium">
            {apiError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border-2 border-black shadow-lg p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Payment Information</h2>
                <button
                  type="button"
                  onClick={fillExampleCardDetails}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors duration-200 font-medium border-2 border-black shadow-md text-sm"
                >
                  Fill Example
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Card Number */}
                <div className="mb-6">
                  <label htmlFor="cardNumber" className="block text-sm font-bold text-gray-700 mb-2">
                    Card Number
                  </label>
                  <input
                    type="text"
                    id="cardNumber"
                    name="cardNumber"
                    value={formData.cardNumber}
                    onChange={handleInputChange}
                    placeholder="1234 5678 9012 3456"
                    maxLength={16}
                    className={`w-full px-4 py-3 border-2 ${
                      errors.cardNumber ? 'border-red-500' : 'border-black'
                    } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium`}
                  />
                  {errors.cardNumber && (
                    <p className="mt-2 text-sm text-red-600 font-medium">{errors.cardNumber}</p>
                  )}
                </div>

                {/* Cardholder Name */}
                <div className="mb-6">
                  <label htmlFor="cardHolderName" className="block text-sm font-bold text-gray-700 mb-2">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    id="cardHolderName"
                    name="cardHolderName"
                    value={formData.cardHolderName}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    className={`w-full px-4 py-3 border-2 ${
                      errors.cardHolderName ? 'border-red-500' : 'border-black'
                    } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium`}
                  />
                  {errors.cardHolderName && (
                    <p className="mt-2 text-sm text-red-600 font-medium">{errors.cardHolderName}</p>
                  )}
                </div>

                {/* Expiry Date and CVV */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label htmlFor="expiryDate" className="block text-sm font-bold text-gray-700 mb-2">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      id="expiryDate"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleInputChange}
                      placeholder="MM/YY"
                      maxLength={5}
                      className={`w-full px-4 py-3 border-2 ${
                        errors.expiryDate ? 'border-red-500' : 'border-black'
                      } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium`}
                    />
                    {errors.expiryDate && (
                      <p className="mt-2 text-sm text-red-600 font-medium">{errors.expiryDate}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="cvv" className="block text-sm font-bold text-gray-700 mb-2">
                      CVV
                    </label>
                    <input
                      type="text"
                      id="cvv"
                      name="cvv"
                      value={formData.cvv}
                      onChange={handleInputChange}
                      placeholder="123"
                      maxLength={4}
                      className={`w-full px-4 py-3 border-2 ${
                        errors.cvv ? 'border-red-500' : 'border-black'
                      } rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium`}
                    />
                    {errors.cvv && (
                      <p className="mt-2 text-sm text-red-600 font-medium">{errors.cvv}</p>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full px-6 py-4 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200 font-bold text-lg border-2 border-black shadow-md disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <span className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                      Processing...
                    </span>
                  ) : (
                    `Place Order - $${cart.totalPrice.toFixed(2)}`
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border-2 border-black shadow-lg p-6 sticky top-24">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Summary</h2>

              {/* Cart Items */}
              <div className="space-y-4 mb-6">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-16 h-16 bg-gray-200 rounded-md border-2 border-black flex-shrink-0 overflow-hidden">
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
                            className="w-8 h-8 text-gray-400"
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
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 text-sm">{item.productName}</p>
                      <p className="text-gray-600 text-sm">Qty: {item.quantity}</p>
                      <p className="font-medium text-blue-600 text-sm">${item.subtotal.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t-2 border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Total Items:</span>
                  <span className="font-medium">{cart.totalItems}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-xl font-bold text-gray-800">Total:</span>
                  <span className="text-3xl font-bold text-blue-600">${cart.totalPrice.toFixed(2)}</span>
                </div>
              </div>

              {/* Security Notice */}
              <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-600 rounded-md">
                <p className="text-sm text-blue-800 font-medium">
                  🔒 Your payment information is secure and encrypted.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Checkout;
