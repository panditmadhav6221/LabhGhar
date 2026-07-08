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


@asynccontextmanager
async def lifespan(app):
    yield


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
    import os
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", 8000)))
