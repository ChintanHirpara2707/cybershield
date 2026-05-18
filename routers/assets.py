from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from database import get_db
from models.asset import Asset, AssetStatus, RiskLevel
from models.user import User
from schemas.asset import AssetCreate, AssetResponse, AssetUpdate
from utils.auth import get_current_user

router = APIRouter(tags=["assets"])


def _get_asset_or_404(asset_id: int, db: Session) -> Asset:
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Asset not found")
    return asset


def _validate_owner(owner_id: int, db: Session) -> None:
    if not db.query(User).filter(User.id == owner_id).first():
        raise HTTPException(status_code=400, detail="Owner not found")


@router.get("", response_model=list[AssetResponse])
def list_assets(
    asset_type: str | None = Query(None, alias="type"),
    risk_level: RiskLevel | None = Query(None, alias="risk"),
    status: AssetStatus | None = None,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Asset)
    if asset_type is not None:
        query = query.filter(Asset.asset_type == asset_type)
    if risk_level is not None:
        query = query.filter(Asset.risk_level == risk_level)
    if status is not None:
        query = query.filter(Asset.status == status)
    return query.all()


@router.get("/{asset_id}", response_model=AssetResponse)
def get_asset(
    asset_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _get_asset_or_404(asset_id, db)


@router.post("", response_model=AssetResponse, status_code=status.HTTP_201_CREATED)
def create_asset(
    asset_in: AssetCreate,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _validate_owner(asset_in.owner_id, db)
    asset = Asset(**asset_in.model_dump())
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset


@router.put("/{asset_id}", response_model=AssetResponse)
def update_asset(
    asset_id: int,
    asset_in: AssetUpdate,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    asset = _get_asset_or_404(asset_id, db)
    updates = asset_in.model_dump(exclude_unset=True)

    if "owner_id" in updates:
        _validate_owner(updates["owner_id"], db)

    for field, value in updates.items():
        setattr(asset, field, value)

    db.commit()
    db.refresh(asset)
    return asset


@router.delete("/{asset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_asset(
    asset_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    asset = _get_asset_or_404(asset_id, db)
    db.delete(asset)
    db.commit()
