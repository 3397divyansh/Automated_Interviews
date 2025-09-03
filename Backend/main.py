from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import time

app = FastAPI()

# IMPORTANT: Configure CORS to allow your React app to communicate with FastAPI
origins = [
    "http://localhost:5173", # The default port for Vite React apps
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class UserMessage(BaseModel):
    user_message: str

@app.post("/interview")
async def handle_interview(message: UserMessage):
    print(f"Received from frontend: {message.user_message}")
    # This is placeholder logic. Replace this with your actual AI logic later.
    if "hello" in message.user_message.lower():
        ai_response = "Hello! Thank you for starting the interview. How are you today?"
    else:
        ai_response = "I have received your answer. Please tell me more about your experience with React and Python."
    
    # Simulate some processing time
    time.sleep(2)
    
    return {"ai_message": ai_response}

# To run the server, use this command in your terminal:
# uvicorn main:app --reload