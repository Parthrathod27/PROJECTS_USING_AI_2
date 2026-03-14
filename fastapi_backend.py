import os
from fastapi import FastAPI, WebSocket, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Dict
import asyncio
import random
import datetime

app = FastAPI()

# Mock Database
users_db = {
    "user_1": {"balance": 50000.0, "portfolio": {}}
}

# Mock Market Data
stocks = ["RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK"]

class Order(BaseModel):
    user_id: str
    symbol: str
    quantity: int
    price: float
    side: str  # "BUY" or "SELL"

@app.websocket("/ws/stocks")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            # Stream random price updates
            data = {s: round(random.uniform(100, 5000), 2) for s in stocks}
            await websocket.send_json(data)
            await asyncio.sleep(1)
    except Exception as e:
        print(f"WebSocket error: {e}")
    finally:
        await websocket.close()

@app.post("/place_order")
async def place_order(order: Order):
    # 1. Market Hours Check (Mock: 9:15 AM to 3:30 PM IST)
    now = datetime.datetime.now()
    if now.hour < 9 or (now.hour == 15 and now.minute > 30) or now.hour > 15:
        # Note: In a real app, check for weekends too
        pass # Skipping for mock simplicity

    user = users_db.get(order.user_id)
    if not user:
        throw HTTPException(status_code=404, detail="User not found")

    total_cost = order.quantity * order.price

    if order.side == "BUY":
        # 2. Insufficient Funds Check
        if user["balance"] < total_cost:
            raise HTTPException(status_code=400, detail="Insufficient funds")
        
        # 3. Execute Transaction
        user["balance"] -= total_cost
        user["portfolio"][order.symbol] = user["portfolio"].get(order.symbol, 0) + order.quantity
    
    elif order.side == "SELL":
        # Check if user has enough shares
        if user["portfolio"].get(order.symbol, 0) < order.quantity:
            raise HTTPException(status_code=400, detail="Insufficient shares")
        
        user["balance"] += total_cost
        user["portfolio"][order.symbol] -= order.quantity

    return {"status": "success", "new_balance": user["balance"]}

def calculate_pnl(buy_price, current_price, quantity):
    """Standard Financial Math for P&L"""
    return (current_price - buy_price) * quantity

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
