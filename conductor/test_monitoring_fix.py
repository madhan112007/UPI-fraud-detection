import requests

print("Testing corrected Transaction Monitoring endpoint...")

test_data = {
    "transactionId": "test_123",
    "amount": 75000,
    "payerVPA": "test@paytm",
    "payeeVPA": "merchant@okaxis",
    "timestamp": "2025-12-28T12:30:00Z"
}

try:
    response = requests.post(
        "https://guardian-ai-trans-monitor.onrender.com/analyze",
        json=test_data,
        timeout=10
    )
    
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print(f"SUCCESS: {response.json()}")
    else:
        print(f"Error: {response.text}")
        
except Exception as e:
    print(f"Exception: {e}")

print("Test completed!")