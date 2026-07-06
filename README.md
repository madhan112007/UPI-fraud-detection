# GuardianAI — UPI Fraud Detection System

A full-stack, real-time UPI fraud detection platform built like a production PSP (Payment Service Provider). It intercepts transactions at the PSP-NPCI layer, runs them through 4 AI fraud detection agents, and either approves or blocks them before money moves.

---

## Architecture Overview

```
React Frontend (GPay-like UI)
        │
        ▼
Spring Boot Backend (Port 8080)
        │
        ├── Receiver Analysis (spam reports, account age, history)
        │
        ├── Local Agent Orchestration (4 agents in parallel)
        │   ├── Agent 1 — Anomaly Detection
        │   ├── Agent 2 — Transaction Monitoring
        │   ├── Agent 3 — Risk Scoring
        │   └── Agent 4 — Decision Engine
        │
        ├── Razorpay Order Creation (mock-safe)
        │
        ├── Bank Account Debit / Credit
        │
        └── PSP → NPCI Simulation
```

---

## Project Structure

```
guardianai/
├── frontend/                        # React app (GPay-like UI)
│   └── src/
│       ├── UPIApp.js                # Main UPI payment interface
│       ├── App.css                  # Responsive mobile-first styles
│       └── PaymentForm.js           # Payment form component
│
├── backend/                         # Spring Boot (Java 17)
│   └── src/main/java/com/guardianai/backend/
│       ├── controller/
│       │   ├── UPIController.java   # UPI transfer, balance, capture endpoints
│       │   ├── PaymentController.java
│       │   └── OrkesTestController.java
│       ├── service/
│       │   ├── UPIService.java      # Main transaction orchestration flow
│       │   ├── FraudDetectionService.java  # Agent orchestration logic
│       │   ├── LocalAgentService.java      # 4 local fraud detection agents
│       │   ├── ReceiverAnalysisService.java # Payee risk profiling
│       │   ├── BankAccountService.java     # Balance, debit, credit
│       │   ├── PaymentService.java         # Razorpay integration (mock-safe)
│       │   └── OrkesService.java           # Orkes Conductor (optional)
│       └── config/
│           ├── RazorpayConfig.java
│           └── WebConfig.java
│
├── agents/
│   ├── guardianai-ml/               # FastAPI ML microservice (Isolation Forest)
│   └── pec_agent3/                  # Anomaly detection agent (deployed on Render)
│
└── conductor/                       # Orkes Conductor workflow definitions
    └── workflows/fraud_detection_workflow.json
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Axios |
| Backend | Spring Boot 3.5, Java 17, Maven |
| HTTP Client | Spring WebFlux (WebClient) |
| Payment Gateway | Razorpay Java SDK 1.4.3 |
| ML Agents | Python, FastAPI, scikit-learn (Isolation Forest) |
| Workflow (optional) | Orkes Conductor |
| Deployment (agents) | Render.com |

---

## Fraud Detection Logic

### Transaction Risk Tiers

| Amount | Behaviour |
|---|---|
| ₹1 – ₹5,000 | Fast-approved, minimal risk check |
| ₹5,001 – ₹1,00,000 | Full 4-agent analysis |
| > ₹1,00,000 | Auto-blocked |

### 4 Local Agents

**Agent 1 — Anomaly Detection**
- Amount z-score analysis
- Suspicious VPA pattern detection
- Returns anomaly score (0.0 – 1.0)

**Agent 2 — Transaction Monitoring**
- Device ID validation
- Amount threshold flags (CLEAN / FLAGGED / SUSPICIOUS / BLOCKED)

**Agent 3 — Risk Scoring**
- Location-based risk
- Amount-based risk tiers
- Returns risk level: LOW / MEDIUM / HIGH

**Agent 4 — Decision Engine**
- Combines all agent scores
- Final action: ALLOW / REVIEW / BLOCK
- Channel routing: UPI / CARD / NET_BANKING

### Receiver Analysis
Before fraud agents run, the payee is profiled:
- Spam report history
- Account age and verification status
- Transaction history patterns
- If receiver risk is HIGH → transaction blocked immediately

### Risk Threshold
```
Combined Risk Score > 65% → BLOCK
Combined Risk Score ≤ 65% → ALLOW
```

---

## API Endpoints

### UPI Transfer
```
POST /api/upi/transfer
```
```json
{
  "payerVPA": "user@paytm",
  "payeeVPA": "kanika@paytm",
  "amount": 500,
  "deviceId": "device_001",
  "location": "Chennai"
}
```

### Check Balance
```
GET /api/upi/balance/{vpa}
```

### Capture Razorpay Payment
```
POST /api/upi/capture
```
```json
{
  "paymentId": "pay_xxx",
  "orderId": "order_xxx",
  "amount": 500
}
```

---

## Getting Started

### Prerequisites
- Java 17+
- Node.js 18+
- Maven 3.8+

### 1. Backend
```bash
cd backend
mvn spring-boot:run
```
Backend starts on `http://localhost:8080`

### 2. Frontend
```bash
cd frontend
npm install
npm start
```
Frontend starts on `http://localhost:3000`

---

## Configuration

Edit `backend/src/main/resources/application.properties`:

```properties
# Server
server.port=8080

# Razorpay (replace with real keys for live mode)
razorpay.key.id=rzp_test_YOUR_KEY
razorpay.key.secret=YOUR_SECRET

# Fraud threshold (percentage)
fraud.risk.threshold=65.0
```

> If Razorpay credentials are left as placeholders, the system automatically switches to **mock mode** — transactions still process successfully with simulated order IDs.

---

## Test Accounts

| VPA | Balance |
|---|---|
| `user@paytm` | ₹10,000 |
| `kanika@paytm` | Receiver |
| `merchant@paytm` | Receiver |

**UPI PIN:** Any 4–6 digit number (simulated, not validated)

---

## ML Agent (guardianai-ml)

A standalone FastAPI microservice using Isolation Forest for anomaly detection.

```bash
cd agents/guardianai-ml
pip install -r requirements.txt
python train_model.py
python main.py
# Runs on http://localhost:8001
```

**15 engineered features** across:
- Amount patterns (z-score, percentile, 3x average flag)
- Velocity (transactions per hour/minute)
- Merchant trust (new merchant, amount vs average)
- Location (new device, new country)
- Time (unusual hour, weekend flag)

**Risk levels:** LOW (0–20) → MEDIUM (21–40) → HIGH (41–70) → CRITICAL (71–100)

---

## Deployed Agents (Render.com)

| Agent | URL |
|---|---|
| Anomaly Detection | https://pec-agent3.onrender.com |
| Transaction Monitoring | https://guardian-ai-trans-monitor.onrender.com |
| Risk Scoring | https://pec-risk-a3.onrender.com |
| Alert/Block Decision | https://alert-block-agent.onrender.com |

> Remote agents may be in sleep mode on free Render tier. The backend automatically falls back to local agent implementations.

---

## Key Design Decisions

- **Local-first agents** — No dependency on external services for core fraud detection. Remote agents are optional enhancements.
- **Mock-safe Razorpay** — Invalid credentials trigger mock mode automatically, so the payment flow never breaks during development.
- **Receiver profiling before fraud check** — Blocks known bad actors before spending compute on agent analysis.
- **Parallel agent execution** — All 4 agents run concurrently via `CompletableFuture.allOf()` for low latency.
- **PSP-NPCI simulation** — Mimics the real UPI stack: PSP approval → NPCI settlement → balance update.

---

## License

MIT
