import enum
from datetime import datetime

from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from database import Base


class RiskLevel(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class AssetStatus(str, enum.Enum):
    active = "active"
    inactive = "inactive"


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    asset_type = Column(String(100), nullable=False, index=True)
    ip_address = Column(String(45), nullable=True)
    os = Column(String(100), nullable=True)
    risk_level = Column(Enum(RiskLevel), default=RiskLevel.low, nullable=False, index=True)
    status = Column(Enum(AssetStatus), default=AssetStatus.active, nullable=False, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    owner = relationship("User", backref="assets")
