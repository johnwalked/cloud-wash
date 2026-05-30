/* ============================================
   CLOUD WASH – Chapa Payment Integration
   Uses Chapa Inline.js for secure payments
   ============================================ */

(function () {
  // ---- Configuration ----
  // Replace with your actual Chapa public key
  const CHAPA_PUBLIC_KEY = 'CHAPUBK_TEST-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';

  // Generate unique transaction reference
  function generateTxRef() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `CW-${timestamp}-${random}`;
  }

  // ---- Handle Form Submission ----
  const orderForm = document.getElementById('orderForm');

  if (orderForm) {
    orderForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // Validate form using app.js validation
      const formData = window.validateOrderForm();
      if (!formData) return;

      // Show loading state
      const payBtn = document.getElementById('payBtn');
      const originalContent = payBtn.innerHTML;
      payBtn.innerHTML = '<span class="spinner"></span> Processing...';
      payBtn.disabled = true;

      // Short delay for UX
      setTimeout(() => {
        initializeChapaPayment(formData, payBtn, originalContent);
      }, 500);
    });
  }

  // ---- Initialize Chapa Payment ----
  function initializeChapaPayment(formData, payBtn, originalContent) {
    try {
      // Initialize Chapa Inline checkout
      const chapa = new ChapaCheckout({
        publicKey: CHAPA_PUBLIC_KEY,
        amount: formData.amount,
        currency: 'ETB',
        email: formData.email,
        first_name: formData.firstName,
        last_name: formData.lastName,
        phone_number: formData.phone,
        tx_ref: generateTxRef(),
        
        // Customize the checkout
        title: 'Cloud Wash Payment',
        description: `${formData.service} laundry service – Pickup: ${formData.pickupDate}`,

        // Callback URL (replace with your server endpoint)
        callbackUrl: 'https://cloudwash.et/api/payment/callback',
        returnUrl: window.location.href + '#order',

        // Custom styling to match our theme
        customizations: {
          buttonText: `Pay ETB ${formData.amount.toLocaleString()}`,
          styles: `
            .chapa-pay-button {
              background: linear-gradient(135deg, #06d6a0, #00b4d8) !important;
              border: none !important;
              border-radius: 9999px !important;
              font-family: 'Outfit', sans-serif !important;
              font-weight: 600 !important;
            }
          `
        },

        // Success callback
        onSuccessfulPayment: function (response) {
          console.log('Payment successful:', response);
          window.showToast('Payment successful! We will schedule your pickup shortly. 🎉', 'success');
          
          // Reset form
          orderForm.reset();
          document.getElementById('orderTotal').style.display = 'none';

          // Reset button
          payBtn.innerHTML = originalContent;
          payBtn.disabled = false;

          // Store order details (in production, send to your server)
          saveOrderDetails(formData, response);
        },

        // Payment close/cancel callback
        onPaymentFailure: function (error) {
          console.error('Payment failed:', error);
          window.showToast('Payment was not completed. Please try again.', 'error');
          
          // Reset button
          payBtn.innerHTML = originalContent;
          payBtn.disabled = false;
        },

        onClose: function () {
          // Reset button when modal is closed
          payBtn.innerHTML = originalContent;
          payBtn.disabled = false;
        }
      });

      // Open the Chapa payment modal
      chapa.initialize();

    } catch (error) {
      console.error('Chapa initialization error:', error);

      // Fallback: if Chapa Inline.js is not loaded or errors
      // Provide a manual payment flow
      handleChapaFallback(formData, payBtn, originalContent);
    }
  }

  // ---- Fallback: Redirect-based payment ----
  function handleChapaFallback(formData, payBtn, originalContent) {
    // Reset button
    payBtn.innerHTML = originalContent;
    payBtn.disabled = false;

    // Show informative message
    window.showToast('Preparing your payment...', 'success');

    // In production, you would make a server-side API call to
    // initialize the transaction and get a checkout URL.
    // For demo purposes, we show a success simulation.
    
    // Simulate the flow for demo
    setTimeout(() => {
      const confirmed = confirm(
        `Cloud Wash Order Summary:\n\n` +
        `Service: ${formData.service}\n` +
        `Amount: ETB ${formData.amount.toLocaleString()}\n` +
        `Pickup: ${formData.pickupDate}\n` +
        `Address: ${formData.address}\n` +
        `Delivery: FREE 🚚\n\n` +
        `In production, this will open the Chapa payment gateway.\n` +
        `Click OK to simulate a successful payment.`
      );

      if (confirmed) {
        window.showToast('Payment successful! We will schedule your pickup shortly. 🎉', 'success');
        orderForm.reset();
        document.getElementById('orderTotal').style.display = 'none';
      }
    }, 300);
  }

  // ---- Save Order Details ----
  function saveOrderDetails(formData, paymentResponse) {
    const order = {
      ...formData,
      paymentId: paymentResponse?.tx_ref || generateTxRef(),
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };

    // In production, send this to your backend API
    console.log('Order saved:', order);

    // For demo: store in localStorage
    const orders = JSON.parse(localStorage.getItem('cloudwash_orders') || '[]');
    orders.push(order);
    localStorage.setItem('cloudwash_orders', JSON.stringify(orders));
  }
})();
