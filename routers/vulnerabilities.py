from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from database import get_db
from models.asset import Asset
from models.user import User
from models.vulnerability import Severity, VulnStatus, Vulnerability
from schemas.vulnerability import VulnCreate, VulnResponse, VulnUpdate
from utils.auth import get_current_user

router = APIRouter(tags=["vulnerabilities"])


def _get_vulnerability_or_404(vuln_id: int, db: Session) -> Vulnerability:
    vuln = db.query(Vulnerability).filter(Vulnerability.id == vuln_id).first()
    if not vuln:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vulnerability not found")
    return vuln


def _validate_asset(asset_id: int, db: Session) -> None:
    if not db.query(Asset).filter(Asset.id == asset_id).first():
        raise HTTPException(status_code=400, detail="Asset not found")


def _validate_reporter(reported_by: int, db: Session) -> None:
    if not db.query(User).filter(User.id == reported_by).first():
        raise HTTPException(status_code=400, detail="Reporter not found")


@router.get("", response_model=list[VulnResponse])
def list_vulnerabilities(
    severity: Severity | None = None,
    status: VulnStatus | None = None,
    asset_id: int | None = None,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Vulnerability)
    if severity is not None:
        query = query.filter(Vulnerability.severity == severity)
    if status is not None:
        query = query.filter(Vulnerability.status == status)
    if asset_id is not None:
        query = query.filter(Vulnerability.asset_id == asset_id)
    return query.all()


@router.get("/{vuln_id}", response_model=VulnResponse)
def get_vulnerability(
    vuln_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _get_vulnerability_or_404(vuln_id, db)


@router.post("", response_model=VulnResponse, status_code=status.HTTP_201_CREATED)
def create_vulnerability(
    vuln_in: VulnCreate,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _validate_asset(vuln_in.asset_id, db)
    _validate_reporter(vuln_in.reported_by, db)
    vuln = Vulnerability(**vuln_in.model_dump())
    db.add(vuln)
    db.commit()
    db.refresh(vuln)
    return vuln


@router.put("/{vuln_id}", response_model=VulnResponse)
def update_vulnerability(
    vuln_id: int,
    vuln_in: VulnUpdate,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    vuln = _get_vulnerability_or_404(vuln_id, db)
    updates = vuln_in.model_dump(exclude_unset=True)

    if "asset_id" in updates:
        _validate_asset(updates["asset_id"], db)
    if "reported_by" in updates:
        _validate_reporter(updates["reported_by"], db)

    for field, value in updates.items():
        setattr(vuln, field, value)

    db.commit()
    db.refresh(vuln)
    return vuln


@router.delete("/{vuln_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_vulnerability(
    vuln_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    vuln = _get_vulnerability_or_404(vuln_id, db)
    db.delete(vuln)
    db.commit()
