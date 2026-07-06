import requests
import time

# Correct agent URLs with proper endpoints
agents = {
    "Anomaly Detection": {
        "health": "https://pec-agent3.onrender.com/health",
        "endpoint": "https://pec-agent3.onrender.com/analyze"
    },
    "Transaction Monitoring": {
        "health": "http s://guardian-ai-trans-monitor.onrender.com/health", 
        "endpoint": "https://guardian-ai-trans-monitor.onrender.com/analyze"  # Changed from /monitor
    },
    "Risk Scoring": {
        "health": "https://pec-risk-a3.onrender.com/health",
        "endpoint": "https://pec-risk-a3.onrender.com/score"
    },
    "Alert & Block Decision": {
        "health": "https://alert-block-agent.onrender.com/health",
        "endpoint": "https://alert-block-agent.onrender.com/decision"
    }
}

print("Waking up and testing all agents...")
print("=" * 60)

# Step 1: Wake up all agents by calling health endpoints
print("Step 1: Waking up agents...")
for agent_name, urls in agents.items():
    print(f"Waking up {agent_name}...")
    try:
        response = requests.get(urls["health"], timeout=30)
        print(f"  Health check: {response.status_code}")
    except Exception as e:
        print(f"  Health check failed: {e}")

print("\nWaiting 10 seconds for agents to fully wake up...")
time.sleep(10)

# Step 2: Test actual endpoints
print("\nStep 2: Testing agent endpoints...")

test_data = {
    "transactionId": "test_123",
    "amount": 75000,
    "payerVPA": "test@paytm", 
    "payeeVPA": "merchant@okaxis",
    "merchantId": "RwhfZun9PeBpXh",
    "deviceId": "test_device",
    "timestamp": "2025-12-28T12:30:00Z"
}

decision_data = {
    "transaction_id": "test_123",
    "merchant_id": "RwhfZun9PeBpXh", 
    "amount": 75000,
    "risk_score": 65.0,
    "customer_contact": {"phone": "+919999999999", "email": "customer@example.com"},
    "merchant_contact": {"phone": "+919999999998", "email": "merchant@example.com"},
    "metadata": {
        "device_id": "test_device",
        "ip": "127.0.0.1", 
        "timestamp": "2025-12-28T12:30:00Z",
        "reason_codes": []
    }
}

working_count = 0

for agent_name, urls in agents.items():
    print(f"\nTesting {agent_name}...")
    try:
        # Use specific data for decision agent
        data = decision_data if "decision" in urls["endpoint"] else test_data
        
        response = requests.post(
            urls["endpoint"],
            json=data,
            timeout=15,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            result = response.json()
            print(f"  SUCCESS: {result}")
            working_count += 1
        else:
            print(f"  FAILED: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"  ERROR: {e}")

print(f"\n{'='*60}")
print(f"FINAL RESULT: {working_count}/4 agents working")

if working_count == 4:
    print("🎉 ALL AGENTS ARE NOW WORKING!")
elif working_count >= 2:
    print("⚠️ PARTIAL SUCCESS - Some agents working")
else:
    print("❌ MOST AGENTS STILL NOT WORKING")

print("Agent debugging completed!")