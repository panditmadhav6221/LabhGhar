from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import supabase
from seed_data import seed_schemes
from routes.auth import router as auth_router
from routes.schemes import router as schemes_router
from routes.bookmarks import router as bookmarks_router


@asynccontextmanager
async def lifespan(app):
    seed_schemes(supabase)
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


@app.get("/")
def root():
    return {"message": "LabhGhar API chal raha hai!"}


@app.get("/api/health")
def health():
    return {"status": "ok", "version": "2.0"}


if __name__ == "__main__":
    import uvicorn
    import os
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
