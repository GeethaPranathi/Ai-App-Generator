"""Session repository (SQLite sync)."""

from datetime import UTC, datetime

from sqlalchemy import select, update
from sqlalchemy.orm import Session as DBSession

from app.db.models.session import Session


def get_by_id(db: DBSession, session_id: str) -> Session | None:
    """Get session by ID."""
    return db.get(Session, session_id)


def get_by_refresh_token_hash(db: DBSession, token_hash: str) -> Session | None:
    """Get session by refresh token hash."""
    result = db.execute(
        select(Session).where(
            Session.refresh_token_hash == token_hash,
            Session.is_active.is_(True),
        )
    )
    return result.scalar_one_or_none()


def get_user_sessions(
    db: DBSession,
    user_id: str,
    *,
    active_only: bool = True,
) -> list[Session]:
    """Get all sessions for a user."""
    query = select(Session).where(Session.user_id == user_id)
    if active_only:
        query = query.where(Session.is_active.is_(True))
    query = query.order_by(Session.last_used_at.desc())
    result = db.execute(query)
    return list(result.scalars().all())


def create(
    db: DBSession,
    *,
    user_id: str,
    refresh_token_hash: str,
    expires_at: datetime,
    device_name: str | None = None,
    device_type: str | None = None,
    ip_address: str | None = None,
    user_agent: str | None = None,
) -> Session:
    """Create a new session."""
    session = Session(
        user_id=user_id,
        refresh_token_hash=refresh_token_hash,
        expires_at=expires_at,
        device_name=device_name,
        device_type=device_type,
        ip_address=ip_address,
        user_agent=user_agent,
    )
    db.add(session)
    db.flush()
    db.refresh(session)
    return session


def update_last_used(db: DBSession, session_id: str) -> None:
    """Update session last used timestamp."""
    db.execute(
        update(Session).where(Session.id == session_id).values(last_used_at=datetime.now(UTC))
    )
    db.flush()


def deactivate(db: DBSession, session_id: str) -> Session | None:
    """Deactivate a session (logout)."""
    session = get_by_id(db, session_id)
    if session:
        session.is_active = False
        db.add(session)
        db.flush()
    return session


def deactivate_all_user_sessions(db: DBSession, user_id: str) -> int:
    """Deactivate all sessions for a user. Returns count of deactivated sessions."""
    result = db.execute(
        update(Session)
        .where(Session.user_id == user_id, Session.is_active.is_(True))
        .values(is_active=False)
    )
    db.flush()
    return getattr(result, "rowcount", 0) or 0


def deactivate_by_refresh_token_hash(db: DBSession, token_hash: str) -> Session | None:
    """Deactivate session by refresh token hash."""
    session = get_by_refresh_token_hash(db, token_hash)
    if session:
        session.is_active = False
        db.add(session)
        db.flush()
    return session
