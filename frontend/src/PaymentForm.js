import React, { useState } from 'react';
import axios from 'axios';

const PaymentForm = () => {
  const [paymentData, setPaymentData] = useState({
    amount: '',
    userId: '',
    deviceId: navigator.userAgent,
    location: 'Mumbai'
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('http://localhost:8080/api/payment/process', {
        ...paymentData,
        amount: parseFloat(paymentData.amount),
        timestamp: new Date().toISOString()
      });
      
      const { decision, razorpayOrder, status } = response.data;
      
      if (decision === 'ALLOW' && razorpayOrder) {
        const options = {
          key: 'rzp_test_RwiJUPVj3qsj0C',
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          order_id: razorpayOrder.orderId,
          name: 'GuardianAI Payment',
          description: 'Secure Payment with Fraud Detection',
          handler: async (razorpayResponse) => {
            try {
              await axios.post('http://localhost:8080/api/payment/capture', {
                paymentId: razorpayResponse.razorpay_payment_id,
                amount: parseFloat(paymentData.amount)
              });
              setResult({ success: true, message: 'Payment successful!' });
            } catch (error) {
              setResult({ success: false, message: 'Payment capture failed' });
            }
          },
          prefill: {
            name: 'Customer Name',
            email: 'customer@example.com',
            contact: '9999999999'
          }
        };
        
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        setResult({ 
          success: false, 
          message: 'Payment blocked due to fraud risk',
          riskScore: response.data.riskScore 
        });
      }
    } catch (error) {
      setResult({ success: false, message: 'Error processing payment' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px' }}>
      <h2>GuardianAI Secure Payment</h2>
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label>Amount (₹):</label>
          <input
            type="number"
            value={paymentData.amount}
            onChange={(e) => setPaymentData({...paymentData, amount: e.target.value})}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <label>User ID:</label>
          <input
            type="text"
            value={paymentData.userId}
            onChange={(e) => setPaymentData({...paymentData, userId: e.target.value})}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <label>Location:</label>
          <input
            type="text"
            value={paymentData.location}
            onChange={(e) => setPaymentData({...paymentData, location: e.target.value})}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>
        
        <button 
          type="submit" 
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: loading ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Processing...' : 'Pay Securely'}
        </button>
      </form>
      
      {result && (
        <div style={{
          marginTop: '20px',
          padding: '15px',
          backgroundColor: result.success ? '#d4edda' : '#f8d7da',
          color: result.success ? '#155724' : '#721c24',
          borderRadius: '4px'
        }}>
          <p>{result.message}</p>
          {result.riskScore && (
            <p>Risk Score: {(result.riskScore * 100).toFixed(1)}%</p>
          )}
        </div>
      )}
    </div>
  );
};

export default PaymentForm;