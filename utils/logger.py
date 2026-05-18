from sqlalchemy.orm import Session

from models.audit_log import AuditLog


def log_action(
    db: Session,
    user_id: int,
    action: str,
    module: str,
    description: str | None = None,
    ip: str | None = None,
) -> AuditLog:
    entry = AuditLog(
        action=action,
        module=module,
        description=description,
        ip_address=ip,
        performed_by=user_id,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry
