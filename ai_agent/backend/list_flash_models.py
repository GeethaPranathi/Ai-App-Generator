from google import genai
from app.core.config import settings

client = genai.Client(api_key=settings.GOOGLE_API_KEY)
models = client.models.list()
for m in models:
    if "flash" in m.name.lower():
        print(f"Model: {m.name}, Supported Actions: {m.supported_actions}")
