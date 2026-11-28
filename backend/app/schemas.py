from typing import Annotated, Literal
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import BaseModel, ConfigDict, Field, field_validator


class PreferencePatch(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, validate_default=False)
    # Only explicitly supplied fields are written. Explicit JSON null is invalid.
    byte_units: Literal["SI", "IEC"] = "SI"
    rate_units: Literal["bit/s", "B/s"] = "bit/s"
    timezone: Annotated[str, Field(min_length=1, max_length=255)] = "UTC"
    refresh_seconds: Literal[1, 2, 5, 10] = 2
    row_density: Literal["compact", "comfortable"] = "comfortable"
    retention_days: Annotated[int, Field(ge=0, le=9007199254740991)] = 0

    @field_validator("refresh_seconds", mode="before")
    @classmethod
    def integer_interval(cls, value):
        if type(value) is not int:
            raise ValueError("Expected integer interval.")
        return value

    @field_validator("timezone")
    @classmethod
    def known_timezone(cls, value):
        try:
            ZoneInfo(value)
        except (ValueError, ZoneInfoNotFoundError):
            raise ValueError("Unknown timezone.") from None
        return value


class Pagination(BaseModel):
    model_config = ConfigDict(extra="forbid")
    page: Annotated[int, Field(ge=1, le=9007199254740991)] = 1
    page_size: Annotated[int, Field(ge=1, le=100)] = 25


class SessionQuery(Pagination):
    mode: Literal["live", "replay"] | None = None
