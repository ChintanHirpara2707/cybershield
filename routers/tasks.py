from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models.task import Task, TaskPriority, TaskStatus
from models.user import User
from models.vulnerability import Vulnerability
from schemas.task import TaskCreate, TaskResponse, TaskUpdate
from utils.auth import get_current_user

router = APIRouter(tags=["tasks"])


def _get_task_or_404(task_id: int, db: Session) -> Task:
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    return task


def _validate_vuln(vuln_id: int, db: Session) -> None:
    if not db.query(Vulnerability).filter(Vulnerability.id == vuln_id).first():
        raise HTTPException(status_code=400, detail="Vulnerability not found")


def _validate_assignee(user_id: int, db: Session) -> None:
    if not db.query(User).filter(User.id == user_id).first():
        raise HTTPException(status_code=400, detail="Assignee not found")


@router.get("", response_model=list[TaskResponse])
def list_tasks(
    status: TaskStatus | None = None,
    priority: TaskPriority | None = None,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Task)
    if status is not None:
        query = query.filter(Task.status == status)
    if priority is not None:
        query = query.filter(Task.priority == priority)
    return query.order_by(Task.created_at.desc()).all()


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _get_task_or_404(task_id, db)


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    task_in: TaskCreate,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _validate_vuln(task_in.vulnerability_id, db)
    _validate_assignee(task_in.assigned_to, db)
    task = Task(**task_in.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    task_in: TaskUpdate,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = _get_task_or_404(task_id, db)
    updates = task_in.model_dump(exclude_unset=True)
    if "vulnerability_id" in updates:
        _validate_vuln(updates["vulnerability_id"], db)
    if "assigned_to" in updates:
        _validate_assignee(updates["assigned_to"], db)
    for field, value in updates.items():
        setattr(task, field, value)
    db.commit()
    db.refresh(task)
    return task


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = _get_task_or_404(task_id, db)
    db.delete(task)
    db.commit()
