from fastapi import APIRouter, Depends

from app.api.deps import require_user
from app.models.user import User
from app.services import sentiment_service

router = APIRouter(tags=["sentiment"])


@router.get("/sentiment")
async def sentiment(_user: User = Depends(require_user)) -> dict:
    return await sentiment_service.summary()
