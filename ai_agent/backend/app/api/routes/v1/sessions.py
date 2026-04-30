"""Session management routes."""

from typing import Any

from fastapi import APIRouter, status

from app.api.deps import CurrentUser, SessionSvc
from app.schemas.session import LogoutAllResponse, SessionListResponse

router = APIRouter()


@router.get("", response_model=SessionListResponse)
def list_sessions(
    current_user: CurrentUser,
    session_service: SessionSvc,
) -> Any:
    """Get all active sessions for the current user."""
    return session_service.list_sessions(current_user.id)


@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT, response_model=None)
def logout_session(
    session_id: str,
    current_user: CurrentUser,
    session_service: SessionSvc,
) -> None:
    """Logout a specific session."""
    session_service.logout_session(session_id, current_user.id)


@router.delete("", response_model=LogoutAllResponse)
def logout_all_sessions(
    current_user: CurrentUser,
    session_service: SessionSvc,
) -> Any:
    """Logout from all sessions (logout from all devices)."""
    count = session_service.logout_all_sessions(current_user.id)
    return LogoutAllResponse(
        message="Successfully logged out from all sessions",
        sessions_logged_out=count,
    )
