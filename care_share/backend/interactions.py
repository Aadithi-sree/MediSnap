import google.generativeai as genai
from config import GEMINI_API_KEY

genai.configure(api_key=GEMINI_API_KEY)

COMMON_INTERACTIONS = {
    ("Warfarin", "Aspirin"): {"severity": "severe", "description": "Increased risk of bleeding when combined.", "recommendation": "Monitor INR closely and watch for signs of bleeding."},
    ("Warfarin", "Ibuprofen"): {"severity": "severe", "description": "NSAIDs increase bleeding risk with Warfarin.", "recommendation": "Avoid concomitant use if possible."},
    ("Metformin", "Contrast Dye"): {"severity": "moderate", "description": "Risk of lactic acidosis with iodinated contrast.", "recommendation": "Hold Metformin 48 hours before procedure."},
    ("Lisinopril", "Potassium"): {"severity": "moderate", "description": "Risk of hyperkalemia when combined.", "recommendation": "Monitor potassium levels regularly."},
    ("Simvastatin", "Grapefruit Juice"): {"severity": "moderate", "description": "Increases Simvastatin blood levels.", "recommendation": "Avoid grapefruit juice while on Simvastatin."},
    ("SSRI", "MAOI"): {"severity": "severe", "description": "Risk of serotonin syndrome.", "recommendation": "Allow 14-day washout between MAOI and SSRI."},
    ("ACE Inhibitor", "Potassium-Sparing Diuretic"): {"severity": "moderate", "description": "Increased risk of hyperkalemia.", "recommendation": "Monitor serum potassium."},
    ("Amiodarone", "Warfarin"): {"severity": "severe", "description": "Amiodarone increases Warfarin effect.", "recommendation": "Reduce Warfarin dose by 25-50%."},
}

def check_interactions_ai(medications):
    if not medications or len(medications) < 2:
        return []

    drug_names = [m.get("medicine_name", "") for m in medications if m.get("medicine_name")]
    if len(drug_names) < 2:
        return []

    models_to_try = [
        "models/gemini-2.5-flash",
        "models/gemini-2.0-flash",
        "models/gemini-1.5-flash",
    ]
    prompt = f"""You are a clinical pharmacology expert. Given these medications, check for known drug-drug interactions.

Medications: {', '.join(drug_names)}

For each pair that has a significant interaction, return a JSON array of objects with:
- drug_a: string
- drug_b: string
- severity: "mild" | "moderate" | "severe"
- description: string (what happens)
- recommendation: string (clinical recommendation)

Return only valid JSON array. If no interactions, return empty array []. Do NOT wrap in markdown."""

    for model_name in models_to_try:
        try:
            model = genai.GenerativeModel(model_name=model_name)
            response = model.generate_content(prompt)
            text = response.text.strip()
            if text.startswith("```json"):
                text = text.split("```json")[1]
            if text.startswith("```"):
                text = text.split("```")[0]
            import json
            return json.loads(text.strip())
        except Exception:
            continue
    return []

def check_interactions_local(medications):
    results = []
    if not medications or len(medications) < 2:
        return results

    drug_names = [m.get("medicine_name", "") for m in medications if m.get("medicine_name")]
    for i in range(len(drug_names)):
        for j in range(i + 1, len(drug_names)):
            key = (drug_names[i], drug_names[j])
            rev_key = (drug_names[j], drug_names[i])
            match = COMMON_INTERACTIONS.get(key) or COMMON_INTERACTIONS.get(rev_key)
            if match:
                results.append({
                    "drug_a": drug_names[i],
                    "drug_b": drug_names[j],
                    **match,
                })
    return results
