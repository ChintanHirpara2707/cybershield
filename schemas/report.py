from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field

from schemas.vulnerability import VulnResponse


class ReportType(str, Enum):
    audit = "audit"
    assessment = "assessment"
    incident = "incident"


class ReportStatus(str, Enum):
    draft = "draft"
    final = "final"


class ReportCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    report_type: ReportType
    status: ReportStatus = ReportStatus.draft
    created_by: int
    vuln_ids: list[int] = []


class ReportUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    report_type: ReportType | None = None
    status: ReportStatus | None = None
    created_by: int | None = None
    vuln_ids: list[int] | None = None


class ReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: str | None
    report_type: ReportType
    status: ReportStatus
    created_by: int
    created_at: datetime
    vulnerabilities: list[VulnResponse] = []
