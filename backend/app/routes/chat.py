from fastapi import APIRouter
from ..schemas import ChatMessageRequest, ChatMessageResponse
from ..services.ai_saheli import ask_ai_saheli

router = APIRouter(prefix="/api/chat", tags=["chat"])

@router.post("", response_model=ChatMessageResponse)
async def chat_with_saheli(req: ChatMessageRequest):
    result = await ask_ai_saheli(
        message=req.message,
        language=req.language or "en",
        gestational_week=req.gestational_week or 20
    )
    return ChatMessageResponse(
        reply=result["reply"],
        language=result["language"],
        tips=result.get("tips", []),
        warning_flag=result.get("warning_flag", False)
    )
