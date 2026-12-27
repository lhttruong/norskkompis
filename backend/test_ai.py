import os
from dotenv import load_dotenv
from google import genai

# Load environment variables
load_dotenv()

# Read the API key
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY not found")

# Connect to Gemini
client = genai.Client(api_key=api_key)

# Get user input
sentence = input("Enter a sentence: ")

# Create the prompt
prompt = f"""
You are a Norwegian language teacher.

Translate the following sentence into Norwegian Bokmål
in three different natural ways.

For each translation, provide:
- Norwegian translation
- English translation
- Vietnamese translation

Then explain the difficult Norwegian vocabulary
in Vietnamese for a B1 learner.

Sentence: {sentence}
"""

# Send the request to Gemini
response = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents=prompt
)

# Display the result
print(response.text)