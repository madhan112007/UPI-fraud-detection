import React, { useState, useEffect } from 'react';
import './App.css';

const UPIApp = () => {
  const [currentView, setCurrentView] = useState('home');
  const [amount, setAmount] = useState('');
  const [vpa, setVpa] = useState('');
  const [pin, setPin] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showPinEntry, setShowPinEntry] = useState(false);
  const [pendingTransaction, setPendingTransaction] = useState(null);
  const [balance, setBalance] = useState(25000);
  const [aiStatus, setAiStatus] = useState('Active');
  const [lastScanTime, setLastScanTime] = useState(new Date());

  useEffect(() => {
    const savedTransactions = localStorage.getItem('upi_transactions');
    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    }
    
    // Fetch current balance
    fetchBalance();
  }, []);
  
  const fetchBalance = async () => {
    try {
      setAiStatus('Scanning...');
      const response = await fetch('http://localhost:8080/api/upi/balance/user@paytm');
      const result = await response.json();
      if (result.balance !== undefined) {
        setBalance(result.balance);
      }
      setAiStatus('Active');
      setLastScanTime(new Date());
    } catch (error) {
      console.error('Error fetching balance:', error);
      setAiStatus('Error');
    }
  };

  const saveTransaction = (transaction) => {
    const updatedTransactions = [transaction, ...transactions];
    setTransactions(updatedTransactions);
    localStorage.setItem('upi_transactions', JSON.stringify(updatedTransactions));
  };

  const handlePayment = async () => {
    if (!amount || !vpa) {
      setMessage('Please enter amount and VPA');
      return;
    }
    if (parseFloat(amount) <= 0) {
      setMessage('Amount must be greater than 0');
      return;
    }
    setPendingTransaction({ amount: parseFloat(amount), vpa });
    setShowPinEntry(true);
    setMessage('');
  };

  const processPinEntry = (digit) => {
    if (pin.length < 6) {
      setPin(pin + digit);
    }
  };

  const clearPin = () => {
    setPin('');
  };

  const submitPin = async () => {
    if (pin.length !== 6) {
      setMessage('Please enter 6-digit PIN');
      return;
    }
    setLoading(true);
    setMessage('');
    setAiStatus('Analyzing Transaction...');

    try {
      const response = await fetch('http://localhost:8080/api/upi/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: pendingTransaction.amount,
          payerVPA: 'user@paytm',
          payeeVPA: pendingTransaction.vpa,
          pin: pin,
          merchantId: 'RwhfZun9PeBpXh'
        }),
      });

      setAiStatus('Processing Results...');
      const result = await response.json();
      const transaction = {
        id: result.transactionId || result.upiTransactionId || Date.now().toString(),
        amount: pendingTransaction.amount,
        vpa: pendingTransaction.vpa,
        status: result.status === 'SUCCESS' ? 'Success' : result.status === 'BLOCKED' ? 'Blocked' : 'Failed',
        timestamp: new Date().toLocaleString(),
        type: 'Sent',
        reason: result.status !== 'SUCCESS' ? (result.reason || result.message || 'Transaction failed') : null
      };
      
      saveTransaction(transaction);
      
      if (result.status === 'SUCCESS') {
        setMessage(`Payment successful! Transaction ID: ${transaction.id}`);
        setAmount('');
        setVpa('');
        setAiStatus('Transaction Approved');
        // Update balance after successful transaction
        if (result.payerBalance !== undefined) {
          setBalance(result.payerBalance);
        }
      } else if (result.status === 'BLOCKED') {
        setAiStatus('Fraud Detected - Blocked');
        let blockMessage = `Transaction blocked: ${result.reason || 'High fraud risk detected'}`;
        if (result.agentAlerts && result.agentAlerts.length > 0) {
          blockMessage += '\n\nSecurity Alerts:\n' + result.agentAlerts.join('\n');
        }
        if (result.riskFactors && result.riskFactors.length > 0) {
          blockMessage += '\n\nRisk Factors:\n' + result.riskFactors.map(f => `- ${f}`).join('\n');
        }
        setMessage(blockMessage);
      } else {
        setAiStatus('Transaction Failed');
        setMessage(`Payment failed: ${result.reason || result.message || 'Unknown error'}`);
      }
    } catch (error) {
      const transaction = {
        id: Date.now().toString(),
        amount: pendingTransaction.amount,
        vpa: pendingTransaction.vpa,
        status: 'Failed',
        timestamp: new Date().toLocaleString(),
        type: 'Sent',
        reason: 'Network error'
      };
      saveTransaction(transaction);
      setMessage('Network error. Please try again.');
    } finally {
      setLoading(false);
      setPin('');
      setShowPinEntry(false);
      setPendingTransaction(null);
      setTimeout(() => setAiStatus('Active'), 3000);
    }
  };

  const renderPinEntry = () => {
    if (!showPinEntry) return null;
    return (
      <div className="pin-overlay">
        <div className="pin-modal">
          <div className="pin-header">
            <h3>Enter UPI PIN</h3>
            <p>Pay ₹{pendingTransaction?.amount} to {pendingTransaction?.vpa}</p>
          </div>
          <div className="pin-display">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`pin-dot ${i < pin.length ? 'filled' : ''}`} />
            ))}
          </div>
          <div className="pin-keypad">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((key, index) => (
              <button
                key={index}
                className={`pin-key ${key === '' ? 'empty' : ''}`}
                onClick={() => {
                  if (key === '⌫') clearPin();
                  else if (key !== '') processPinEntry(key.toString());
                }}
                disabled={key === ''}
              >
                {key === '⌫' ? '⌫' : key}
              </button>
            ))}
          </div>
          <div className="pin-actions">
            <button className="pin-cancel" onClick={() => {
              setShowPinEntry(false);
              setPin('');
              setPendingTransaction(null);
            }}>Cancel</button>
            <button 
              className="pin-submit" 
              onClick={submitPin}
              disabled={pin.length !== 6 || loading}
            >
              {loading ? 'Processing...' : 'Pay Now'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderHome = () => (
    <div className="home-view">
      <div className="balance-section">
        <div className="balance-card">
          <div className="balance-header">
            <span className="balance-label">Available Balance</span>
            <button className="refresh-btn" onClick={fetchBalance}>Refresh</button>
          </div>
          <div className="balance-amount">Rs.{balance.toLocaleString()}</div>
          <div className="account-info">
            <span className="bank-name">HDFC Bank</span>
            <span className="account-number">****1234</span>
          </div>
          <div className="ai-status">
            <div className="ai-indicator">
              <div className={`status-dot ${aiStatus.toLowerCase().replace(' ', '-')}`}></div>
              <span className="ai-label">GuardianAI: {aiStatus}</span>
            </div>
            <div className="last-scan">Last scan: {lastScanTime.toLocaleTimeString()}</div>
          </div>
        </div>
      </div>
      
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-grid">
          <button className="action-btn send" onClick={() => setCurrentView('send')}>
            <div className="action-icon">💸</div>
            <span>Send Money</span>
          </button>
          <button className="action-btn request" onClick={() => setCurrentView('request')}>
            <div className="action-icon">💰</div>
            <span>Request</span>
          </button>
          <button className="action-btn scan" onClick={() => setCurrentView('scan')}>
            <div className="action-icon">📱</div>
            <span>Scan & Pay</span>
          </button>
          <button className="action-btn history" onClick={() => setCurrentView('history')}>
            <div className="action-icon">📋</div>
            <span>History</span>
          </button>
        </div>
      </div>

      {transactions.length > 0 && (
        <div className="recent-section">
          <div className="section-header">
            <h3>Recent Transactions</h3>
            <button className="view-all" onClick={() => setCurrentView('history')}>View All</button>
          </div>
          <div className="recent-list">
            {transactions.slice(0, 3).map((transaction) => (
              <div key={transaction.id} className="recent-item">
                <div className="recent-icon">
                  <div className={`status-indicator ${transaction.status.toLowerCase()}`} />
                  <span>{transaction.type === 'Sent' ? '↗️' : '↙️'}</span>
                </div>
                <div className="recent-details">
                  <div className="recent-vpa">{transaction.vpa}</div>
                  <div className="recent-time">{transaction.timestamp}</div>
                </div>
                <div className="recent-amount">
                  <span className={`amount ${transaction.type.toLowerCase()}`}>
                    {transaction.type === 'Sent' ? '-' : '+'}₹{transaction.amount}
                  </span>
                  <div className={`status ${transaction.status.toLowerCase()}`}>
                    {transaction.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderSend = () => (
    <div className="send-view">
      <div className="send-container">
        <div className="send-header">
          <h2>Send Money</h2>
          <p>Enter recipient details</p>
        </div>
        
        <div className="form-section">
          <div className="input-group">
            <label>To (UPI ID)</label>
            <div className="input-wrapper">
              <input
                type="text"
                value={vpa}
                onChange={(e) => setVpa(e.target.value)}
                placeholder="Enter UPI ID (e.g., name@paytm)"
                className="form-input"
              />
              <button className="contact-btn">📞</button>
            </div>
          </div>

          <div className="input-group">
            <label>Amount</label>
            <div className="amount-wrapper">
              <span className="currency-symbol">₹</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="amount-input"
              />
            </div>
          </div>

          <div className="quick-amounts">
            {[100, 500, 1000, 2000, 5000].map((amt) => (
              <button
                key={amt}
                className={`quick-amount ${amount === amt.toString() ? 'selected' : ''}`}
                onClick={() => setAmount(amt.toString())}
              >
                ₹{amt}
              </button>
            ))}
          </div>
        </div>

        <div className="send-actions">
          <button 
            className="proceed-btn"
            onClick={handlePayment}
            disabled={loading || !amount || !vpa}
          >
            {loading ? (
              <span className="loading-spinner">⏳</span>
            ) : (
              `Proceed to Pay ₹${amount || '0'}`
            )}
          </button>
        </div>

        {message.includes('successful') || message.includes('SUCCESS') ? (
          <div className="alert success">
            <span className="alert-icon">✓</span>
            {message}
          </div>
        ) : message.includes('BLOCKED') ? (
          <div className="alert blocked">
            <span className="alert-icon">!</span>
            <div>
              <div className="alert-title">Payment Blocked</div>
              <div className="alert-details">{message}</div>
            </div>
          </div>
        ) : (
          <div className="alert error">
            <span className="alert-icon">×</span>
            {message}
          </div>
        )}
      </div>
    </div>
  );

  const renderHistory = () => (
    <div className="history-view">
      <div className="history-header">
        <h2>Transaction History</h2>
        <div className="filter-tabs">
          <button className="filter-tab active">All</button>
          <button className="filter-tab">Sent</button>
          <button className="filter-tab">Received</button>
        </div>
      </div>
      
      <div className="history-list">
        {transactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>No transactions yet</h3>
            <p>Your transaction history will appear here</p>
            <button className="start-btn" onClick={() => setCurrentView('send')}>
              Send Money
            </button>
          </div>
        ) : (
          transactions.map((transaction) => (
            <div key={transaction.id} className="history-item">
              <div className="history-icon">
                <div className={`transaction-type ${transaction.type.toLowerCase()}`}>
                  {transaction.type === 'Sent' ? '↗️' : '↙️'}
                </div>
                <div className={`status-dot ${transaction.status.toLowerCase()}`} />
              </div>
              <div className="history-content">
                <div className="history-main">
                  <div className="history-vpa">{transaction.vpa}</div>
                  <div className={`history-amount ${transaction.type.toLowerCase()}`}>
                    {transaction.type === 'Sent' ? '-' : '+'}₹{transaction.amount}
                  </div>
                </div>
                <div className="history-meta">
                  <span className="history-id">ID: {transaction.id}</span>
                  <span className="history-time">{transaction.timestamp}</span>
                </div>
                <div className={`history-status ${transaction.status.toLowerCase()}`}>
                  {transaction.status}
                  {transaction.reason && (
                    <span className="failure-reason"> • {transaction.reason}</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="upi-app">
      <header className="app-header">
        <div className="header-content">
          {currentView !== 'home' && (
            <button className="back-btn" onClick={() => setCurrentView('home')}>
              ←
            </button>
          )}
          <div className="header-title">
            <h1>GuardianAI</h1>
            <span className="header-subtitle">AI-Powered Secure Payments</span>
          </div>
          <div className="header-actions">
            <button className="notification-btn">🔔</button>
            <button className="profile-btn">👤</button>
          </div>
        </div>
      </header>

      <main className="app-content">
        {currentView === 'home' && renderHome()}
        {currentView === 'send' && renderSend()}
        {currentView === 'history' && renderHistory()}
        {(currentView === 'request' || currentView === 'scan') && (
          <div className="coming-soon">
            <div className="coming-soon-icon">🚧</div>
            <h2>{currentView === 'request' ? 'Request Money' : 'Scan & Pay'}</h2>
            <p>This feature is coming soon!</p>
            <button className="back-home" onClick={() => setCurrentView('home')}>
              Back to Home
            </button>
          </div>
        )}
      </main>

      <nav className="bottom-nav">
        <button 
          className={`nav-item ${currentView === 'home' ? 'active' : ''}`}
          onClick={() => setCurrentView('home')}
        >
          <div className="nav-icon">🏠</div>
          <span>Home</span>
        </button>
        <button 
          className={`nav-item ${currentView === 'send' ? 'active' : ''}`}
          onClick={() => setCurrentView('send')}
        >
          <div className="nav-icon">💸</div>
          <span>Send</span>
        </button>
        <button 
          className={`nav-item ${currentView === 'history' ? 'active' : ''}`}
          onClick={() => setCurrentView('history')}
        >
          <div className="nav-icon">📋</div>
          <span>History</span>
        </button>
        <button className="nav-item">
          <div className="nav-icon">⚙️</div>
          <span>Settings</span>
        </button>
      </nav>

      {renderPinEntry()}
    </div>
  );
};

export default UPIApp;