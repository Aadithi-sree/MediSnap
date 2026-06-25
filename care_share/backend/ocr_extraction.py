import os
import json
import google.generativeai as genai
from config import GEMINI_API_KEY

genai.configure(api_key=GEMINI_API_KEY)

def _get_mime_type(path):
    ext = os.path.splitext(path)[1].lower()
    return {
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".webp": "image/webp",
        ".bmp": "image/bmp",
        ".gif": "image/gif",
    }.get(ext, "image/png")

def generate_structured_json_from_image(image_path):
    print("Sending image to Gemini for analysis...")

    with open(image_path, 'rb') as f:
        image_data = f.read()

    prompt = """You are a highly intelligent medical assistant trained to read prescriptions and infer medical information.
Given an image of a prescription, extract all visible text and convert it into a fully filled, detailed JSON object using your knowledge of medicine.

If any detail (e.g., dosage, duration, side effects, summary) is missing from the image, infer and fill it appropriately based on the diagnosis, context, and standard medical practices.

Your task:
- Carefully read all text in the prescription image.
- Fill in all fields in the JSON structure below, including disease summary, precautions, medicines, side effects, etc.
- If medication names are mentioned without dosage/duration, fill those in based on typical usage.
- Be accurate, logical, and concise.
- Do not skip any field or leave empty arrays.
- Return only valid JSON. Do NOT wrap it with ```json or any other markdown formatting.

Expected JSON Format:
{
  "patient_name": "string",
  "age": number,
  "gender": "string",
  "prescription_date": "YYYY-MM-DD",
  "doctor_name": "string",
  "diagnosis": "string",
  "disease_info": {
    "summary": "string",
    "precautions": ["string"]
  },
  "medications": [
    {
      "medicine_name": "string",
      "dosage": "string (e.g., 1-0-1)",
      "duration_days": number,
      "total_doses": number,
      "purpose": "string",
      "notes": "string",
      "side_effects": ["string"]
    }
  ],
  "reminders": {
    "enabled": true,
    "times": ["string (e.g., 08:00 AM, 02:00 PM, 08:00 PM)"]
  },
  "additional_notes": "string"
}
"""

    models_to_try = [
        "models/gemini-2.5-flash",
        "models/gemini-2.0-flash",
        "models/gemini-1.5-flash",
    ]
    mime_type = _get_mime_type(image_path)

    for model_name in models_to_try:
        try:
            model = genai.GenerativeModel(model_name=model_name)
            response = model.generate_content([prompt, {"mime_type": mime_type, "data": image_data}])
            return response.text.strip()
        except Exception as e:
            print(f"  Gemini model {model_name} failed: {e}")
            continue

    print("  All Gemini models failed")
    return "{}"

def clean_json_output(gemini_output):
    if "```json" in gemini_output:
        gemini_output = gemini_output.split("```json")[1]
    if "```" in gemini_output:
        gemini_output = gemini_output.split("```")[0]
    return gemini_output.strip()

def parse_json_output(json_str):
    json_str = clean_json_output(json_str)
    return json.loads(json_str)

def process_prescription(image_path):
    generated_json = generate_structured_json_from_image(image_path)
    return parse_json_output(generated_json)

if __name__ == "__main__":
    image_path = "image.png"
    result = process_prescription(image_path)
    print(json.dumps(result, indent=2))
