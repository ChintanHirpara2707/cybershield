from datetime import date, datetime, time

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.audit_log import AuditLog
from models.user import User
from schemas.audit_log import AuditLogResponse
from utils.auth import require_admin

router = APIRouter(tags=["audit-logs"])


@router.get("", response_model=list[AuditLogResponse])
def list_audit_logs(
    module: str | None = None,
    user_id: int | None = None,
    from_date: date | None = None,
    to_date: date | None = None,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(AuditLog)

    if module is not None:
        query = query.filter(AuditLog.module == module)
    if user_id is not None:
        query = query.filter(AuditLog.performed_by == user_id)
    if from_date is not None:
        query = query.filter(
            AuditLog.created_at >= datetime.combine(from_date, time.min)
        )
    if to_date is not None:
        query = query.filter(
            AuditLog.created_at <= datetime.combine(to_date, time.max)
        )

    return query.order_by(AuditLog.created_at.desc()).all()
