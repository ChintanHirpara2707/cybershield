from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models.alert import Alert
from models.user import User
from models.vulnerability import Vulnerability
from schemas.alert import AlertCreate, AlertResponse
from utils.auth import get_current_user, require_admin

router = APIRouter(tags=["alerts"])


def _get_user_alert_or_404(alert_id: int, current_user: User, db: Session) -> Alert:
    alert = (
        db.query(Alert)
        .filter(Alert.id == alert_id, Alert.user_id == current_user.id)
        .first()
    )
    if not alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found")
    return alert


def _validate_alert_targets(user_id: int, vulnerability_id: int | None, db: Session) -> None:
    if not db.query(User).filter(User.id == user_id).first():
        raise HTTPException(status_code=400, detail="User not found")
    if vulnerability_id is not None:
        if not db.query(Vulnerability).filter(Vulnerability.id == vulnerability_id).first():
            raise HTTPException(status_code=400, detail="Vulnerability not found")


@router.get("/unread", response_model=list[AlertResponse])
def list_unread_alerts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Alert)
        .filter(Alert.user_id == current_user.id, Alert.is_read.is_(False))
        .order_by(Alert.created_at.desc())
        .all()
    )


@router.get("", response_model=list[AlertResponse])
def list_alerts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(Alert)
        .filter(Alert.user_id == current_user.id)
        .order_by(Alert.created_at.desc())
        .all()
    )


@router.post("", response_model=AlertResponse, status_code=status.HTTP_201_CREATED)
def create_alert(
    alert_in: AlertCreate,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    _validate_alert_targets(alert_in.user_id, alert_in.vulnerability_id, db)
    alert = Alert(**alert_in.model_dump())
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert


@router.put("/mark-all-read", response_model=dict)
def mark_all_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    updated = (
        db.query(Alert)
        .filter(Alert.user_id == current_user.id, Alert.is_read.is_(False))
        .update({"is_read": True})
    )
    db.commit()
    return {"marked_read": updated}


@router.put("/{alert_id}/read", response_model=AlertResponse)
def mark_alert_read(
    alert_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    alert = _get_user_alert_or_404(alert_id, current_user, db)
    alert.is_read = True
    db.commit()
    db.refresh(alert)
    return alert


@router.delete("/{alert_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_alert(
    alert_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    alert = _get_user_alert_or_404(alert_id, current_user, db)
    db.delete(alert)
    db.commit()
