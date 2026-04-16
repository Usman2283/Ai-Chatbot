import os
from dotenv import load_dotenv
# Import the Google-specific class
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, AIMessage

# Load API Key from a .env file (Ensure your key is named GOOGLE_API_KEY in .env)
load_dotenv()
# 1. Initialize the Gemini LLM
# Common models: "gemini-1.5-flash" (fast) or "gemini-1.5-pro" (powerful)
llm = ChatOpenAI(
    model="gpt-4o-mini",   # fast & cheap (recommended)
    temperature=0.7
)

# 2. Simple In-Memory History
chat_history = []

def ask_question(question: str):
    global chat_history
    
    # Build the message list including history
    messages = []
    for q, a in chat_history:
        messages.append(HumanMessage(content=q))
        messages.append(AIMessage(content=a))
    
    # Add the new question
    messages.append(HumanMessage(content=question))
    
    # 3. Get response from LLM
    response = llm.invoke(messages)
    answer = response.content
    
    # 4. Update history (keep last 10 exchanges)
    chat_history.append((question, answer))
    chat_history = chat_history[-10:] 
    
    return answer