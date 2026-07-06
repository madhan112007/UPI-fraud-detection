import requests
import json
import time

# Agent URLs
agents = {
    "Anomaly Detection": "https://pec-agent3.onrender.com/analyze",
    "Transaction Monitoring": "https://guardian-ai-trans-monitor.onrender.com/monitor", 
    "Risk Scoring": "https://pec-risk-a3.onrender.com/score",
    "Alert & Block Decision": "https://alert-block-agent.onrender.com/decision"
}

# Test transaction data
test_transaction = {
    "transactionId": "test_123",
    "amount": 75000,
    "payerVPA": "test@paytm",
    "payeeVPA": "merchant@okaxis",
    "merchantId": "RwhfZun9PeBpXh",
    "deviceId": "test_device",
    "location": "Mumbai",
    "timestamp": "2025-12-28T12:15:00Z",
    "channel": "UPI"
}

# Decision agent specific data
decision_data = {
    "transaction_id": "test_123",
    "merchant_id": "RwhfZun9PeBpXh",
    "amount": 75000,
    "risk_score": 65.0,
    "customer_contact": {
        "phone": "+919999999999",
        "email": "customer@example.com"
    },
    "merchant_contact": {
        "phone": "+919999999998", 
        "email": "merchant@example.com"
    },
    "metadata": {
        "device_id": "test_device",
        "ip": "127.0.0.1",
        "timestamp": "2025-12-28T12:15:00Z",
        "reason_codes": []
    }
}

print("Testing all 4 fraud detection agents...")
print("=" * 50)

results = {}

for agent_name, url in agents.items():
    print(f"\nTesting {agent_name}...")
    print(f"URL: {url}")
    
    try:
        # Use specific data for decision agent
        if "decision" in url:
            data = decision_data
        else:
            data = test_transaction
            
        response = requests.post(
            url, 
            json=data,
            timeout=10,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"Response: {json.dumps(result, indent=2)}")
            results[agent_name] = {"status": "SUCCESS", "data": result}
        else:
            print(f"Error Response: {response.text}")
            results[agent_name] = {"status": "FAILED", "error": response.text}
            
    except requests.exceptions.Timeout:
        print("TIMEOUT - Agent took too long to respond")
        results[agent_name] = {"status": "TIMEOUT", "error": "Request timeout"}
        
    except requests.exceptions.ConnectionError:
        print("CONNECTION ERROR - Agent is not reachable")
        results[agent_name] = {"status": "CONNECTION_ERROR", "error": "Cannot connect to agent"}
        
    except Exception as e:
        print(f"ERROR: {str(e)}")
        results[agent_name] = {"status": "ERROR", "error": str(e)}
    
    print("-" * 30)

print("\n" + "=" * 50)
print("AGENT STATUS SUMMARY:")
print("=" * 50)

working_agents = 0
for agent_name, result in results.items():
    status = result["status"]
    if status == "SUCCESS":
        print(f"+ {agent_name}: WORKING")
        working_agents += 1
    else:
        print(f"X {agent_name}: {status}")

print(f"\nWorking Agents: {working_agents}/4")

if working_agents == 4:
    print("🎉 ALL AGENTS ARE WORKING!")
elif working_agents >= 2:
    print("⚠️  PARTIAL FUNCTIONALITY - Some agents are down")
else:
    print("🚨 CRITICAL - Most agents are not working")

print("\nAgent functionality check completed!")