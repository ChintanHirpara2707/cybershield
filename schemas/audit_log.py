from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    action: str
    module: str
    description: str | None
    ip_address: str | None
    performed_by: int
    created_at: datetime
