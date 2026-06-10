import os

from dotenv import load_dotenv

from google import genai

load_dotenv()

client = genai.Client(
    api_key=os.getenv(
        "GEMINI_API_KEY"
    )
)


def generate_sql(prompt):

    full_prompt = f"""
You are an expert SQL engineer.

Convert the user request into a valid SQL query.

Rules:
1. Return only SQL.
2. No explanation.
3. No markdown.
4. No code blocks.

User Request:
{prompt}
"""

    response = client.models.generate_content(

        model="gemini-2.5-flash",

        contents=full_prompt
    )

    return response.text.strip()