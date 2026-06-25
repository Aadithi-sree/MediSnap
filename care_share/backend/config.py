import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://neon_user:password@ep-xxx.us-east-2.aws.neon.tech/medisnap?sslmode=require")
JWT_SECRET = os.getenv("JWT_SECRET", "medisnap-jwt-secret-change-in-production")
JWT_EXPIRY_HOURS = int(os.getenv("JWT_EXPIRY_HOURS", "72"))
UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", os.path.join(os.path.dirname(__file__), "uploads"))
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

_raw_creds = os.getenv("GOOGLE_APPLICATION_CREDENTIALS", "gcloud_key.json")
if not os.path.isabs(_raw_creds):
    GOOGLE_APPLICATION_CREDENTIALS = os.path.join(os.path.dirname(__file__), _raw_creds)
else:
    GOOGLE_APPLICATION_CREDENTIALS = _raw_creds
