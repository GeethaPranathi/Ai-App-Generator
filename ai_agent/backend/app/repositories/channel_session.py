"""ChannelSession repository (SQLite sync)."""

from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session as DBSession

from app.db.models.channel_identity import ChannelIdentity
from app.db.models.channel_session import ChannelSession


def get_by_id(db: DBSession, session_id: str) -> ChannelSession | None:
    """Get a channel session by ID."""
    return db.get(ChannelSession, session_id)


def get_by_bot_and_chat(
    db: DBSession,
    bot_id: str,
    platform_chat_id: str,
) -> ChannelSession | None:
    """Get a session by bot + chat ID."""
    result = db.execute(
        select(ChannelSession).where(
            ChannelSession.bot_id == bot_id,
            ChannelSession.platform_chat_id == platform_chat_id,
        )
    )
    return result.scalar_one_or_none()


def get_sessions_for_user(
    db: DBSession,
    user_id: str,
    *,
    skip: int = 0,
    limit: int = 50,
) -> list[ChannelSession]:
    """Get all sessions for a user (via their linked channel identities)."""
    result = db.execute(
        select(ChannelSession)
        .join(ChannelIdentity, ChannelSession.identity_id == ChannelIdentity.id)
        .where(ChannelIdentity.user_id == user_id)
        .order_by(ChannelSession.last_message_at.desc())
        .offset(skip)
        .limit(limit)
    )
    return list(result.scalars().all())


def create(
    db: DBSession,
    *,
    bot_id: str,
    identity_id: str,
    platform_chat_id: str,
    chat_type: str = "private",
    conversation_id: str | None = None,
    project_id: str | None = None,
) -> ChannelSession:
    """Create a new channel session."""
    session = ChannelSession(
        bot_id=bot_id,
        identity_id=identity_id,
        platform_chat_id=platform_chat_id,
        chat_type=chat_type,
        conversation_id=conversation_id,
    )
    db.add(session)
    db.flush()
    db.refresh(session)
    return session


def update(
    db: DBSession,
    *,
    db_session: ChannelSession,
    update_data: dict,
) -> ChannelSession:
    """Update a channel session."""
    for field, value in update_data.items():
        setattr(db_session, field, value)
    db.add(db_session)
    db.flush()
    db.refresh(db_session)
    return db_session


def list_by_bot(
    db: DBSession,
    bot_id: str,
    *,
    skip: int = 0,
    limit: int = 50,
) -> list[ChannelSession]:
    """List sessions for a specific bot with pagination."""
    result = db.execute(
        select(ChannelSession)
        .where(ChannelSession.bot_id == bot_id)
        .order_by(ChannelSession.last_message_at.desc())
        .offset(skip)
        .limit(limit)
    )
    return list(result.scalars().all())


def count_by_bot(db: DBSession, bot_id: str) -> int:
    """Count sessions for a specific bot."""
    from sqlalchemy import func

    result = db.scalar(
        select(func.count()).select_from(ChannelSession).where(ChannelSession.bot_id == bot_id)
    )
    return result or 0


def touch(db: DBSession, db_session: ChannelSession) -> ChannelSession:
    """Update last_message_at to now (UTC)."""
    db_session.last_message_at = datetime.now(UTC)
    db.add(db_session)
    db.flush()
    db.refresh(db_session)
    return db_session
