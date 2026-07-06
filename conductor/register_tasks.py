import requests
import json

# Orkes configuration
ORKES_SERVER_URL = "https://developer.orkescloud.com/api"
KEY_ID = "4k5ffd6fdc2c-e3b5-11f0-abf0-5a674f348f88"
KEY_SECRET = "NmJ8Gua8LLjucenBUCq2pR0qkoOlhd3hJrJ2kRujPr72KOpq"

headers = {
    'Content-Type': 'application/json',
    'X-Authorization': f'{KEY_ID}:{KEY_SECRET}'
}

# Task definitions for HTTP tasks
task_definitions = [
    {
        "name": "anomaly_detection_task",
        "description": "Anomaly Detection Agent",
        "retryCount": 2,
        "timeoutSeconds": 10,
        "inputKeys": ["transactionData"],
        "outputKeys": ["score", "anomalies"],
        "timeoutPolicy": "TIME_OUT_WF",
        "retryLogic": "FIXED",
        "retryDelaySeconds": 2,
        "responseTimeoutSeconds": 10
    },
    {
        "name": "transaction_monitoring_task", 
        "description": "Transaction Monitoring Agent",
        "retryCount": 2,
        "timeoutSeconds": 10,
        "inputKeys": ["transactionData"],
        "outputKeys": ["status", "flags"],
        "timeoutPolicy": "TIME_OUT_WF",
        "retryLogic": "FIXED",
        "retryDelaySeconds": 2,
        "responseTimeoutSeconds": 10
    },
    {
        "name": "risk_scoring_task",
        "description": "Risk Scoring Agent", 
        "retryCount": 2,
        "timeoutSeconds": 10,
        "inputKeys": ["transactionData", "anomalyScore", "monitoringResult"],
        "outputKeys": ["riskScore", "factors"],
        "timeoutPolicy": "TIME_OUT_WF",
        "retryLogic": "FIXED",
        "retryDelaySeconds": 2,
        "responseTimeoutSeconds": 10
    },
    {
        "name": "alert_block_task",
        "description": "Alert and Block Decision Agent",
        "retryCount": 2, 
        "timeoutSeconds": 10,
        "inputKeys": ["transactionData", "riskScore", "anomalyScore", "monitoringResult"],
        "outputKeys": ["action", "message", "alertLevel"],
        "timeoutPolicy": "TIME_OUT_WF",
        "retryLogic": "FIXED",
        "retryDelaySeconds": 2,
        "responseTimeoutSeconds": 10
    }
]

# Register task definitions
print("Registering task definitions...")
for task_def in task_definitions:
    try:
        response = requests.post(
            f'{ORKES_SERVER_URL}/metadata/taskdefs',
            headers=headers,
            json=[task_def]
        )
        
        if response.status_code in [200, 204]:
            print(f"Task registered: {task_def['name']}")
        else:
            print(f"Failed to register {task_def['name']}: {response.status_code} - {response.text}")
            
    except Exception as e:
        print(f"Error registering {task_def['name']}: {e}")

print("\nTask registration completed!")