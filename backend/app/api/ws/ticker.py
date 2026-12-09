from __future__ import annotations

import asyncio

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.services.market.ticker import state

router = APIRouter()
MAX_CLIENTS = 200
_clients = 0


@router.websocket("/ws/ticker")
async def ticker(ws: WebSocket) -> None:
    global _clients
    if _clients >= MAX_CLIENTS:
        await ws.close(code=1013)
        return
    await ws.accept()
    _clients += 1
    try:
        while True:
            await ws.send_json(state.message())
            await asyncio.sleep(1)
    except (WebSocketDisconnect, RuntimeError):
        pass
    finally:
        _clients -= 1
