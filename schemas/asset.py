from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field


class RiskLevel(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class AssetStatus(str, Enum):
    active = "active"
    inactive = "inactive"


class AssetCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    asset_type: str = Field(min_length=1, max_length=100)
    ip_address: str | None = Field(None, max_length=45)
    os: str | None = Field(None, max_length=100)
    risk_level: RiskLevel = RiskLevel.low
    status: AssetStatus = AssetStatus.active
    owner_id: int


class AssetUpdate(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=255)
    asset_type: str | None = Field(None, min_length=1, max_length=100)
    ip_address: str | None = Field(None, max_length=45)
    os: str | None = Field(None, max_length=100)
    risk_level: RiskLevel | None = None
    status: AssetStatus | None = None
    owner_id: int | None = None


class AssetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    asset_type: str
    ip_address: str | None
    os: str | None
    risk_level: RiskLevel
    status: AssetStatus
    owner_id: int
    created_at: datetime
