from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models.user import User, UserRole
from schemas.user import UserResponse, UserUpdate
from utils.auth import get_current_user, hash_password, require_admin

router = APIRouter(tags=["users"])


def _get_user_or_404(user_id: int, db: Session) -> User:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user


def _ensure_self_or_admin(user_id: int, current_user: User) -> None:
    if current_user.role != UserRole.admin and current_user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions",
        )


@router.get("", response_model=list[UserResponse])
def list_users(
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.query(User).all()


@router.get("/{user_id}", response_model=UserResponse)
def get_user(
    user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _ensure_self_or_admin(user_id, current_user)
    return _get_user_or_404(user_id, db)


@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    user_in: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _ensure_self_or_admin(user_id, current_user)
    user = _get_user_or_404(user_id, db)
    is_admin = current_user.role == UserRole.admin

    if user_in.username is not None:
        existing = db.query(User).filter(User.username == user_in.username, User.id != user_id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Username already taken")
        user.username = user_in.username

    if user_in.email is not None:
        existing = db.query(User).filter(User.email == user_in.email, User.id != user_id).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already taken")
        user.email = user_in.email

    if user_in.password is not None:
        user.hashed_password = hash_password(user_in.password)

    if user_in.role is not None:
        if not is_admin:
            raise HTTPException(status_code=403, detail="Only admins can change roles")
        user.role = user_in.role

    if user_in.is_active is not None:
        if not is_admin:
            raise HTTPException(status_code=403, detail="Only admins can change active status")
        user.is_active = user_in.is_active

    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = _get_user_or_404(user_id, db)
    db.delete(user)
    db.commit()
