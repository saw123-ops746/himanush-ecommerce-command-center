from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.routers import dashboard

app = FastAPI(
    title="E-Commerce Command Center API",
    description="Backend API for order tracking and seller dashboard",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "E-Commerce Command Center API is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


@app.get("/demo-dashboard")
def demo_dashboard():
    return {
        "total_orders": 30,
        "delivered": 21,
        "returned": 3,
        "rto": 4,
        "cancelled": 2,
        "revenue": 42500,
        "net_profit": 14300
    }


app.include_router(dashboard.router)