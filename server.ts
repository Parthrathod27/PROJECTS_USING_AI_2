import express from "express";
import { createServer as createViteServer } from "vite";
import { Server } from "socket.io";
import http from "http";
import path from "path";

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server);
  const PORT = 3000;

  app.use(express.json());

  // Mock Market Data
  const stocks = [
    { symbol: "RELIANCE", name: "Reliance Industries", price: 2945.50, change: 1.2 },
    { symbol: "TCS", name: "Tata Consultancy Services", price: 4120.00, change: -0.5 },
    { symbol: "HDFCBANK", name: "HDFC Bank", price: 1450.25, change: 0.8 },
    { symbol: "INFY", name: "Infosys", price: 1620.10, change: -1.1 },
    { symbol: "ICICIBANK", name: "ICICI Bank", price: 1080.45, change: 2.3 },
    { symbol: "ZOMATO", name: "Zomato Ltd", price: 158.20, change: 4.5 },
    { symbol: "TATASTEEL", name: "Tata Steel", price: 145.60, change: -0.2 },
  ];

  // WebSocket for Live Prices
  io.on("connection", (socket) => {
    console.log("Client connected to market stream");
    const interval = setInterval(() => {
      const updates = stocks.map(s => ({
        ...s,
        price: +(s.price + (Math.random() - 0.5) * 10).toFixed(2),
        change: +(s.change + (Math.random() - 0.5) * 0.5).toFixed(2)
      }));
      socket.emit("market_update", updates);
    }, 2000);

    socket.on("disconnect", () => {
      clearInterval(interval);
      console.log("Client disconnected");
    });
  });

  // API Routes
  app.get("/api/stocks", (req, res) => {
    res.json(stocks);
  });

  app.post("/api/order", (req, res) => {
    const { symbol, quantity, side } = req.body;
    // Mock validation
    console.log(`Order received: ${side} ${quantity} ${symbol}`);
    res.json({ status: "success", message: `Order for ${quantity} ${symbol} placed successfully.` });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
