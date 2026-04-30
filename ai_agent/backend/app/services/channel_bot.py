"""ChannelBotService — business logic for bot management (SQLite sync)."""

from __future__ import annotations

import logging
import secrets

from sqlalchemy.orm import Session as DBSession

from app.core.channel_crypto import decrypt_token, encrypt_token
from app.core.exceptions import NotFoundError
from app.db.models.channel_bot import ChannelBot
from app.repositories import channel_bot_repo
from app.schemas.channel_bot import ChannelBotCreate, ChannelBotUpdate

logger = logging.getLogger(__name__)


class ChannelBotService:
    """Service for channel bot management."""

    def __init__(self, db: DBSession) -> None:
        self.db = db

    def create(self, data: ChannelBotCreate) -> ChannelBot:
        """Create a new channel bot with an encrypted token."""
        token_encrypted = encrypt_token(data.token)
        webhook_secret = secrets.token_urlsafe(32) if data.webhook_mode else None
        return channel_bot_repo.create(
            self.db,
            platform=data.platform,
            name=data.name,
            token_encrypted=token_encrypted,
            webhook_mode=data.webhook_mode,
            webhook_url=data.webhook_url,
            webhook_secret=webhook_secret,
            access_policy=data.access_policy.model_dump(),
            ai_model_override=data.ai_model_override,
            system_prompt_override=data.system_prompt_override,
            project_id=None,
        )

    def get(self, bot_id: str) -> ChannelBot:
        """Get a bot by ID; raises NotFoundError if not found."""
        bot = channel_bot_repo.get_by_id(self.db, bot_id)
        if not bot:
            raise NotFoundError(
                message="Channel bot not found",
                details={"bot_id": bot_id},
            )
        return bot

    def find_active(self, bot_id: str) -> ChannelBot | None:
        """Return an active bot by ID, or None (used by webhook handlers)."""
        bot = channel_bot_repo.get_by_id(self.db, bot_id)
        if not bot or not bot.is_active:
            return None
        return bot

    def list_all(self, *, skip: int = 0, limit: int = 50) -> tuple[list[ChannelBot], int]:
        """List all bots with total count."""
        bots = channel_bot_repo.list_all(self.db, skip=skip, limit=limit)
        total = channel_bot_repo.count(self.db)
        return bots, total

    def list_by_platform(self, platform: str | None = None) -> list[ChannelBot]:
        """Return bots, optionally filtered by platform."""
        if platform:
            return channel_bot_repo.get_by_platform(self.db, platform)
        return channel_bot_repo.list_all(self.db)

    def update(self, bot_id: str, data: ChannelBotUpdate) -> ChannelBot:
        """Update a channel bot."""
        bot = self.get(bot_id)
        update_data = data.model_dump(exclude_unset=True)
        if "token" in update_data:
            update_data["token_encrypted"] = encrypt_token(update_data.pop("token"))
        if "access_policy" in update_data and update_data["access_policy"] is not None:
            policy = update_data["access_policy"]
            update_data["access_policy"] = (
                policy.model_dump() if hasattr(policy, "model_dump") else policy
            )
        return channel_bot_repo.update(self.db, db_bot=bot, update_data=update_data)

    def delete(self, bot_id: str) -> None:
        """Delete a channel bot."""
        self.get(bot_id)
        channel_bot_repo.delete(self.db, bot_id)

    def activate(self, bot_id: str) -> ChannelBot:
        """Set is_active = True."""
        bot = self.get(bot_id)
        return channel_bot_repo.update(self.db, db_bot=bot, update_data={"is_active": True})

    def deactivate(self, bot_id: str) -> ChannelBot:
        """Set is_active = False."""
        bot = self.get(bot_id)
        return channel_bot_repo.update(self.db, db_bot=bot, update_data={"is_active": False})

    def get_decrypted_token(self, bot: ChannelBot) -> str:
        """Return the decrypted bot token."""
        return decrypt_token(bot.token_encrypted)

    def get_active_polling_bots(self, platform: str) -> list[ChannelBot]:
        """Return active polling (non-webhook) bots for the given platform."""
        return channel_bot_repo.get_active_polling_bots(self.db, platform)

    def list_sessions(self, bot_id: str, *, skip: int = 0, limit: int = 50) -> tuple[list, int]:
        """List channel sessions for this bot."""
        from app.repositories import channel_session_repo

        items = channel_session_repo.list_by_bot(self.db, bot_id, skip=skip, limit=limit)
        total = channel_session_repo.count_by_bot(self.db, bot_id)
        return items, total
