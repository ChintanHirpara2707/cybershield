import enum
from datetime import datetime

from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from database import Base
from models.report_vulnerability import report_vulnerability


class ReportType(str, enum.Enum):
    audit = "audit"
    assessment = "assessment"
    incident = "incident"


class ReportStatus(str, enum.Enum):
    draft = "draft"
    final = "final"


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    report_type = Column(Enum(ReportType), nullable=False, index=True)
    status = Column(Enum(ReportStatus), default=ReportStatus.draft, nullable=False, index=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    creator = relationship("User", backref="reports")
    vulnerabilities = relationship(
        "Vulnerability",
        secondary=report_vulnerability,
        backref="reports",
    )
