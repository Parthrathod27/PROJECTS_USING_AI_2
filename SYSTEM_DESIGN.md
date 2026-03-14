# System Design Document: GrowwClone

## 1. Tech Stack
- **Frontend**: React (Web) / React Native (Mobile) for a cross-platform experience.
- **Backend**: Node.js (Express) or FastAPI (Python) for high-performance asynchronous processing.
- **Database**: PostgreSQL for transactional data (Orders, Users, Portfolios).
- **Caching & Real-time**: Redis for real-time price caching and Pub/Sub for live updates.
- **WebSockets**: Socket.io or FastAPI WebSockets for streaming live market data.
- **Infrastructure**: AWS/GCP with Kubernetes for scaling microservices.

## 2. Microservices Architecture
- **User/KYC Service**: Handles registration, Aadhaar/PAN verification, and profile management.
- **Market Data Service**: Aggregates data from exchanges/vendors and broadcasts via WebSockets.
- **Order Management System (OMS)**: Validates, routes, and tracks buy/sell orders.
- **Portfolio Service**: Calculates real-time P&L, holdings, and investment history.
- **Payment Service**: Integrates with UPI/NetBanking for fund transfers.

## 3. API Strategy
- **Market Data**: 
  - **Alpha Vantage / Finnhub**: Global data.
  - **Upstox / Zerodha (Kite) / Angel One**: Local Indian broker APIs for NSE/BSE data.
- **Payments**: Razorpay or Cashfree for UPI and NetBanking integration.
- **KYC**: Digilocker or specialized providers like Signzy for automated verification.

## 4. Data Flow: 'Buy Order' Journey
1. **UI**: User clicks 'Buy' on a stock.
2. **API Gateway**: Request is authenticated and routed to the **Order Service**.
3. **Validation**: Order Service checks user balance (via **Payment/Ledger Service**) and market status.
4. **Placement**: Order is sent to the **Exchange Adapter** which communicates with NSE/BSE.
5. **Execution**: Exchange confirms execution.
6. **Update**: Order Service updates status; **Portfolio Service** updates holdings; **Notification Service** alerts the user.
