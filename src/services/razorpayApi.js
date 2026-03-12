/**
 * Razorpay API Service
 * Secure communication with backend for payment processing
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * Get Razorpay Key ID from backend
 */
export const getRazorpayKey = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/razorpay/key`);
        const data = await response.json();
        return data.key_id;
    } catch (error) {
        console.error('Error fetching Razorpay key:', error);
        throw error;
    }
};

/**
 * Create a new order through backend
 * @param {Object} orderDetails - Order details
 * @param {number} orderDetails.amount - Amount in paise
 * @param {string} orderDetails.currency - Currency code (default: INR)
 * @param {Object} orderDetails.notes - Additional notes
 */
export const createOrder = async (orderDetails) => {
    try {
        const response = await fetch(`${API_BASE_URL}/razorpay/create-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(orderDetails),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to create order');
        }

        return await response.json();
    } catch (error) {
        console.error('Error creating order:', error);
        throw error;
    }
};

/**
 * Verify payment signature through backend
 * @param {Object} paymentDetails - Payment response from Razorpay
 */
export const verifyPayment = async (paymentDetails) => {
    try {
        const response = await fetch(`${API_BASE_URL}/razorpay/verify-payment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(paymentDetails),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Payment verification failed');
        }

        return await response.json();
    } catch (error) {
        console.error('Error verifying payment:', error);
        throw error;
    }
};

/**
 * Get payment details
 * @param {string} paymentId - Razorpay payment ID
 */
export const getPaymentDetails = async (paymentId) => {
    try {
        const response = await fetch(`${API_BASE_URL}/razorpay/payment/${paymentId}`);

        if (!response.ok) {
            throw new Error('Failed to fetch payment details');
        }

        return await response.json();
    } catch (error) {
        console.error('Error fetching payment details:', error);
        throw error;
    }
};

/**
 * Request refund (admin only)
 * @param {Object} refundDetails - Refund request details
 */
export const requestRefund = async (refundDetails) => {
    try {
        const response = await fetch(`${API_BASE_URL}/razorpay/refund`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(refundDetails),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Refund request failed');
        }

        return await response.json();
    } catch (error) {
        console.error('Error requesting refund:', error);
        throw error;
    }
};

/**
 * Load Razorpay checkout script
 */
export const loadRazorpayScript = () => {
    return new Promise((resolve, reject) => {
        try {
            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;

            const timeout = setTimeout(() => {
                // If script hasn't loaded within 8s, treat as failure
                script.onerror = null;
                script.onload = null;
                resolve(false);
            }, 8000);

            script.onload = () => {
                clearTimeout(timeout);
                resolve(true);
            };

            script.onerror = (e) => {
                clearTimeout(timeout);
                console.error('Razorpay script failed to load:', e);
                resolve(false);
            };

            document.body.appendChild(script);
        } catch (err) {
            console.error('Error while injecting Razorpay script:', err);
            reject(err);
        }
    });
};

/**
 * Clear Razorpay localStorage data (for privacy)
 */
export const clearRazorpayData = () => {
    const razorpayKeys = [
        'rzp_checkout_anon_id',
        'rzp_device_id',
        'rzp_stored_checkout_id'
    ];

    razorpayKeys.forEach(key => {
        localStorage.removeItem(key);
    });

    console.log('Razorpay session data cleared');
};

/**
 * Initialize secure payment flow
 * @param {Object} options - Payment options
 */
export const initiateSecurePayment = async (options) => {
    const {
        amount,
        currency = 'INR',
        dentistName,
        appointmentDate,
        timeSlot,
        userDetails,
        onSuccess,
        onError,
        onDismiss
    } = options;

    try {
        // Step 1: Load Razorpay script
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
            throw new Error('Failed to load Razorpay SDK');
        }

        // Step 2: Get Razorpay key from backend
        const keyId = await getRazorpayKey();

        // Step 3: Create order through backend
        const orderResponse = await createOrder({
            amount: amount * 100, // Convert to paise
            currency,
            notes: {
                dentist: dentistName,
                date: appointmentDate,
                timeSlot: timeSlot
            }
        });

        if (!orderResponse.success) {
            throw new Error('Failed to create order');
        }

        // Step 4: Open Razorpay checkout
        const razorpayOptions = {
            key: keyId,
            amount: orderResponse.order.amount,
            currency: orderResponse.order.currency,
            order_id: orderResponse.order.id,
            name: 'Bliss Dental Care',
            description: `Dental Consultation - ${dentistName}`,
            image: 'https://cdn-icons-png.flaticon.com/512/2382/2382461.png',
            handler: async function (response) {
                try {
                    // Step 5: Verify payment through backend
                    const verifyResponse = await verifyPayment({
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature
                    });

                    if (verifyResponse.success) {
                        // Clear sensitive data
                        clearRazorpayData();

                        onSuccess({
                            paymentId: response.razorpay_payment_id,
                            orderId: response.razorpay_order_id,
                            amount: amount,
                            verified: true
                        });
                    } else {
                        onError(new Error('Payment verification failed'));
                    }
                } catch (error) {
                    onError(error);
                }
            },
            prefill: {
                name: userDetails?.name || '',
                email: userDetails?.email || '',
                contact: userDetails?.phone || ''
            },
            theme: {
                color: '#bf1a2f'
            },
            modal: {
                ondismiss: function () {
                    clearRazorpayData();
                    onDismiss?.();
                }
            }
        };

        const razorpay = new window.Razorpay(razorpayOptions);
        razorpay.open();

    } catch (error) {
        console.error('Payment initiation error:', error);
        onError(error);
    }
};

const razorpayApi = {
    getRazorpayKey,
    createOrder,
    verifyPayment,
    getPaymentDetails,
    requestRefund,
    loadRazorpayScript,
    clearRazorpayData,
    initiateSecurePayment
};

export default razorpayApi;
