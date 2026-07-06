import requests
import json
import base64

# Orkes configuration
ORKES_SERVER_URL = "https://developer.orkescloud.com/api"
KEY_ID = "4k5ffd6fdc2c-e3b5-11f0-abf0-5a674f348f88"
KEY_SECRET = "NmJ8Gua8LLjucenBUCq2pR0qkoOlhd3hJrJ2kRujPr72KOpq"

print("Testing Orkes authentication methods...")

# Method 1: X-Authorization header
print("\n1. Testing X-Authorization header...")
headers1 = {
    'Content-Type': 'application/json',
    'X-Authorization': f'{KEY_ID}:{KEY_SECRET}'
}

try:
    response = requests.get(f'{ORKES_SERVER_URL}/metadata/workflow', headers=headers1)
    print(f"Status: {response.status_code}")
    if response.status_code != 200:
        print(f"Error: {response.text}")
except Exception as e:
    print(f"Exception: {e}")

# Method 2: Basic Auth
print("\n2. Testing Basic Authentication...")
auth_string = f"{KEY_ID}:{KEY_SECRET}"
encoded_auth = base64.b64encode(auth_string.encode()).decode()

headers2 = {
    'Content-Type': 'application/json',
    'Authorization': f'Basic {encoded_auth}'
}

try:
    response = requests.get(f'{ORKES_SERVER_URL}/metadata/workflow', headers=headers2)
    print(f"Status: {response.status_code}")
    if response.status_code != 200:
        print(f"Error: {response.text}")
except Exception as e:
    print(f"Exception: {e}")

# Method 3: Bearer token
print("\n3. Testing Bearer token...")
headers3 = {
    'Content-Type': 'application/json',
    'Authorization': f'Bearer {KEY_SECRET}'
}

try:
    response = requests.get(f'{ORKES_SERVER_URL}/metadata/workflow', headers=headers3)
    print(f"Status: {response.status_code}")
    if response.status_code != 200:
        print(f"Error: {response.text}")
except Exception as e:
    print(f"Exception: {e}")

print("\nAuthentication test completed!")