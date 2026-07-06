import requests

# Test the exact credentials
url = "https://developer.orkescloud.com/api/metadata/workflow"
headers = {
    "X-Authorization": "4k5ffd6fdc2c-e3b5-11f0-abf0-5a674f348f88:NmJ8Gua8LLjucenBUCq2pR0qkoOlhd3hJrJ2kRujPr72KOpq",
    "Content-Type": "application/json"
}

print("Testing Orkes API with exact credentials...")
try:
    response = requests.get(url, headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
    
    if response.status_code == 200:
        print("SUCCESS: Credentials are working!")
    else:
        print("FAILED: Credentials not working")
        
except Exception as e:
    print(f"Error: {e}")