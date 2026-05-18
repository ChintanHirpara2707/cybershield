from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from database import get_db
from models.report import Report
from models.user import User
from models.vulnerability import Vulnerability
from schemas.report import ReportCreate, ReportResponse, ReportUpdate
from utils.auth import get_current_user

router = APIRouter(tags=["reports"])


def _get_report_or_404(report_id: int, db: Session) -> Report:
    report = (
        db.query(Report)
        .options(joinedload(Report.vulnerabilities))
        .filter(Report.id == report_id)
        .first()
    )
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")
    return report


def _validate_creator(created_by: int, db: Session) -> None:
    if not db.query(User).filter(User.id == created_by).first():
        raise HTTPException(status_code=400, detail="Creator not found")


def _validate_vuln_ids(vuln_ids: list[int], db: Session) -> list[Vulnerability]:
    if not vuln_ids:
        return []
    unique_ids = list(dict.fromkeys(vuln_ids))
    vulns = db.query(Vulnerability).filter(Vulnerability.id.in_(unique_ids)).all()
    if len(vulns) != len(unique_ids):
        raise HTTPException(status_code=400, detail="One or more vulnerabilities not found")
    return vulns


def _to_response(report: Report) -> ReportResponse:
    return ReportResponse.model_validate(report)


@router.get("", response_model=list[ReportResponse])
def list_reports(
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    reports = db.query(Report).options(joinedload(Report.vulnerabilities)).all()
    return [_to_response(r) for r in reports]


@router.get("/{report_id}", response_model=ReportResponse)
def get_report(
    report_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _to_response(_get_report_or_404(report_id, db))


@router.post("", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
def create_report(
    report_in: ReportCreate,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _validate_creator(report_in.created_by, db)
    data = report_in.model_dump()
    vuln_ids = data.pop("vuln_ids")

    report = Report(**data)
    report.vulnerabilities = _validate_vuln_ids(vuln_ids, db)
    db.add(report)
    db.commit()
    db.refresh(report)
    return _to_response(_get_report_or_404(report.id, db))


@router.put("/{report_id}", response_model=ReportResponse)
def update_report(
    report_id: int,
    report_in: ReportUpdate,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = _get_report_or_404(report_id, db)
    updates = report_in.model_dump(exclude_unset=True)

    if "created_by" in updates:
        _validate_creator(updates["created_by"], db)

    vuln_ids = updates.pop("vuln_ids", None)
    for field, value in updates.items():
        setattr(report, field, value)

    if vuln_ids is not None:
        report.vulnerabilities = _validate_vuln_ids(vuln_ids, db)

    db.commit()
    return _to_response(_get_report_or_404(report_id, db))


@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_report(
    report_id: int,
    _: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = _get_report_or_404(report_id, db)
    db.delete(report)
    db.commit()
