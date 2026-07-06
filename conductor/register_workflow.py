import requests
import json

# Orkes configuration
ORKES_SERVER_URL = "https://developer.orkescloud.com/api"
KEY_ID = "4k5ffd6fdc2c-e3b5-11f0-abf0-5a674f348f88"
KEY_SECRET = "NmJ8Gua8LLjucenBUCq2pR0qkoOlhd3hJrJ2kRujPr72KOpq"

# Load workflow definition
with open('workflows/fraud_detection_workflow.json', 'r') as f:
    workflow_def = json.load(f)

# Register workflow
headers = {
    'Content-Type': 'application/json',
    'X-Authorization': f'{KEY_ID}:{KEY_SECRET}'
}

response = requests.put(
    f'{ORKES_SERVER_URL}/metadata/workflow',
    headers=headers,
    json=workflow_def
)

if response.status_code == 200:
    print("Workflow registered successfully!")
    print(f"Workflow Name: {workflow_def['name']}")
    print(f"Version: {workflow_def['version']}")
else:
    print(f"Failed to register workflow: {response.status_code}")
    print(response.text)