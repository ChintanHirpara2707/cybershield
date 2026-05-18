from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, SessionLocal, engine
import models.alert  # noqa: F401
import models.audit_log  # noqa: F401
import models.asset  # noqa: F401
import models.report  # noqa: F401
import models.report_vulnerability  # noqa: F401
import models.user  # noqa: F401
import models.task  # noqa: F401
import models.vulnerability  # noqa: F401
from models.user import User, UserRole
from routers import alerts, assets, audit_logs, auth, health, reports, tasks, users, vulnerabilities
from utils.auth import hash_password


def seed_default_admin() -> None:
    """Create default admin if that account does not exist (even when other users already exist)."""
    db = SessionLocal()
    try:
        email_taken = db.query(User).filter(User.email == "admin@cybershield.com").first()
        username_taken = db.query(User).filter(User.username == "admin").first()
        if email_taken is None and username_taken is None:
            db.add(
                User(
                    username="admin",
                    email="admin@cybershield.com",
                    hashed_password=hash_password("Admin@123"),
                    role=UserRole.admin,
                )
            )
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_default_admin()
    yield


app = FastAPI(title="CyberShield API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router, prefix="/auth")
app.include_router(users.router, prefix="/users")
app.include_router(assets.router, prefix="/assets")
app.include_router(vulnerabilities.router, prefix="/vulnerabilities")
app.include_router(tasks.router, prefix="/tasks")
app.include_router(reports.router, prefix="/reports")
app.include_router(alerts.router, prefix="/alerts")
app.include_router(audit_logs.router, prefix="/audit-logs")


@app.get("/")
def root():
    return {"message": "CyberShield API"}
