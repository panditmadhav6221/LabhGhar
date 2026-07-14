import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import supabase
from routes.auth import router as auth_router
from routes.schemes import router as schemes_router
from routes.bookmarks import router as bookmarks_router
from routes.updates import router as updates_router
from routes.scraper import router as scraper_router
from routes.notifications import router as notifications_router
from routes.application_tracking import router as application_tracking_router
from routes.scholarships import router as scholarships_router
from routes.nearby_services import router as nearby_services_router
from routes.life_events import router as life_events_router
from routes.feedback import router as feedback_router
from routes.referrals import router as referrals_router
from routes.ai_chat import router as ai_chat_router
from routes.calendar import router as calendar_router
from routes.exams import router as exams_router
from routes.certificates import router as certificates_router
import logging
import os

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(name)s] %(levelname)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logging.getLogger("urllib3").setLevel(logging.WARNING)
logging.getLogger("httpx").setLevel(logging.WARNING)

logger = logging.getLogger("labhghar")

SCHEME_UPDATE_INTERVAL = 6 * 3600  # 6 hours in seconds
CALENDAR_UPDATE_INTERVAL = 24 * 3600  # 24 hours in seconds


async def scheme_update_loop():
    """Background loop that updates schemes every 6 hours."""
    from jobs.scheme_updater import run_full_update
    while True:
        try:
            logger.info("Running scheduled scheme update...")
            await asyncio.get_event_loop().run_in_executor(None, run_full_update)
            logger.info("Scheme update completed.")
        except Exception as e:
            logger.error(f"Scheme update error: {e}")
        await asyncio.sleep(SCHEME_UPDATE_INTERVAL)


async def calendar_update_loop():
    """Background loop that updates calendar events every 24 hours."""
    from jobs.calendar_updater import run_calendar_update
    while True:
        try:
            logger.info("Running scheduled calendar update...")
            await asyncio.get_event_loop().run_in_executor(None, run_calendar_update)
            logger.info("Calendar update completed.")
        except Exception as e:
            logger.error(f"Calendar update error: {e}")
        await asyncio.sleep(CALENDAR_UPDATE_INTERVAL)


@asynccontextmanager
async def lifespan(app: FastAPI):
    scheme_task = asyncio.create_task(scheme_update_loop())
    calendar_task = asyncio.create_task(calendar_update_loop())
    logger.info("Scheme updater scheduled (every 6 hours)")
    logger.info("Calendar updater scheduled (every 24 hours)")
    yield
    scheme_task.cancel()
    calendar_task.cancel()
    try:
        await scheme_task
        await calendar_task
    except asyncio.CancelledError:
        pass


app = FastAPI(title="LabhGhar API", version="2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(schemes_router)
app.include_router(bookmarks_router)
app.include_router(updates_router)
app.include_router(scraper_router)
app.include_router(notifications_router)
app.include_router(application_tracking_router)
app.include_router(scholarships_router)
app.include_router(nearby_services_router)
app.include_router(life_events_router)
app.include_router(feedback_router)
app.include_router(referrals_router)
app.include_router(ai_chat_router)
app.include_router(calendar_router)
app.include_router(exams_router)
app.include_router(certificates_router)


@app.get("/")
def root():
    return {"message": "LabhGhar API chal raha hai!"}


@app.get("/api/health")
def health():
    return {"status": "ok", "version": "2.0"}


@app.get("/api/ping")
def ping():
    return {"ping": "pong"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 8000)))
