import os
import json
from datetime import datetime, timezone, date
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from flask_migrate import Migrate
from sqlalchemy import or_
from config import DATABASE_URL, UPLOAD_FOLDER
from models import db, User, Upload, Prescription, Medication, MedicationLog, HealthMetric, FamilyMember, DrugInteraction
from auth_utils import hash_password, check_password, create_token, require_auth
from ocr_extraction import process_prescription
from interactions import check_interactions_local, check_interactions_ai

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = DATABASE_URL
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.json.ensure_ascii = False

CORS(app, resources={r"/api/*": {"origins": "*"}})
db.init_app(app)
Migrate(app, db)

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "timestamp": datetime.now(timezone.utc).isoformat()})

@app.route("/api/auth/signup", methods=["POST"])
def signup():
    data = request.get_json()
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({"error": "Email and password required"}), 400
    if User.query.filter_by(email=data["email"].lower().strip()).first():
        return jsonify({"error": "Email already registered"}), 409
    user = User(
        email=data["email"].lower().strip(),
        password_hash=hash_password(data["password"]),
        display_name=data.get("display_name", ""),
    )
    db.session.add(user)
    db.session.commit()
    token = create_token(user.id)
    return jsonify({"token": token, "user": user.to_dict()}), 201

@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({"error": "Email and password required"}), 400
    user = User.query.filter_by(email=data["email"].lower().strip()).first()
    if not user or not check_password(data["password"], user.password_hash):
        return jsonify({"error": "Invalid email or password"}), 401
    token = create_token(user.id)
    return jsonify({"token": token, "user": user.to_dict()})

@app.route("/api/auth/google", methods=["POST"])
def google_auth():
    data = request.get_json()
    if not data or not data.get("email"):
        return jsonify({"error": "Email required"}), 400
    user = User.query.filter_by(email=data["email"].lower().strip()).first()
    if not user:
        user = User(
            email=data["email"].lower().strip(),
            password_hash=hash_password(os.urandom(32).hex()),
            display_name=data.get("display_name", ""),
            avatar_url=data.get("avatar_url", ""),
        )
        db.session.add(user)
        db.session.commit()
    token = create_token(user.id)
    return jsonify({"token": token, "user": user.to_dict()})

@app.route("/api/auth/me", methods=["GET"])
@require_auth
def get_me():
    user = User.query.get(request.user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"user": user.to_dict()})

@app.route("/api/profile", methods=["PUT"])
@require_auth
def update_profile():
    user = User.query.get(request.user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    data = request.get_json()
    for field in ["display_name", "avatar_url", "blood_group", "age", "sex", "height", "weight", "phone"]:
        if field in data:
            setattr(user, field, data[field])
    db.session.commit()
    return jsonify({"user": user.to_dict()})

@app.route("/api/upload", methods=["POST"])
@require_auth
def upload_file():
    if "file" not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No selected file"}), 400

    file_path = os.path.join(UPLOAD_FOLDER, f"{request.user_id}_{file.filename}")
    file.save(file_path)

    try:
        parsed_data = process_prescription(file_path)

        if not parsed_data or not parsed_data.get("medications"):
            return jsonify({"error": "Could not extract medication data from the image"}), 422

        upload = Upload(
            user_id=request.user_id,
            file_name=file.filename,
            image_path=file_path,
            raw_ocr_text=json.dumps(parsed_data),
        )
        db.session.add(upload)
        db.session.flush()

        prescription = Prescription(
            upload_id=upload.id,
            user_id=request.user_id,
            patient_name=parsed_data.get("patient_name", ""),
            age=parsed_data.get("age"),
            gender=parsed_data.get("gender", ""),
            prescription_date=_parse_date(parsed_data.get("prescription_date")),
            doctor_name=parsed_data.get("doctor_name", ""),
            diagnosis=parsed_data.get("diagnosis", ""),
            disease_summary=parsed_data.get("disease_info", {}).get("summary", ""),
            disease_precautions=parsed_data.get("disease_info", {}).get("precautions", []),
            additional_notes=parsed_data.get("additional_notes", ""),
            reminder_times=parsed_data.get("reminders", {}).get("times", []),
        )
        db.session.add(prescription)
        db.session.flush()

        for med in parsed_data.get("medications", []):
            medication = Medication(
                prescription_id=prescription.id,
                medicine_name=med.get("medicine_name", ""),
                dosage=med.get("dosage", ""),
                duration_days=med.get("duration_days"),
                total_doses=med.get("total_doses"),
                purpose=med.get("purpose", ""),
                notes=med.get("notes", ""),
                side_effects=med.get("side_effects", []),
            )
            db.session.add(medication)

        db.session.commit()
        return jsonify({"message": "Upload processed successfully", "prescription": prescription.to_dict()}), 201

    except Exception as e:
        db.session.rollback()
        print(f"Upload error: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

def _parse_date(date_str):
    if not date_str:
        return None
    try:
        return datetime.strptime(str(date_str), "%Y-%m-%d").date()
    except (ValueError, TypeError):
        return None

@app.route("/api/uploads", methods=["GET"])
@require_auth
def list_uploads():
    uploads = Upload.query.filter_by(user_id=request.user_id).order_by(Upload.created_at.desc()).all()
    result = []
    for u in uploads:
        d = u.to_dict()
        presc = Prescription.query.filter_by(upload_id=u.id).first()
        d["diagnosis"] = presc.diagnosis if presc else None
        d["prescription_id"] = presc.id if presc else None
        result.append(d)
    return jsonify({"uploads": result})

@app.route("/api/uploads/<int:upload_id>", methods=["GET"])
@require_auth
def get_upload(upload_id):
    upload = Upload.query.filter_by(id=upload_id, user_id=request.user_id).first()
    if not upload:
        return jsonify({"error": "Upload not found"}), 404
    presc = Prescription.query.filter_by(upload_id=upload.id).first()
    return jsonify({"upload": upload.to_dict(), "prescription": presc.to_dict() if presc else None})

@app.route("/api/prescriptions", methods=["GET"])
@require_auth
def list_prescriptions():
    prescriptions = Prescription.query.filter_by(user_id=request.user_id).order_by(Prescription.created_at.desc()).all()
    return jsonify({"prescriptions": [p.to_dict() for p in prescriptions]})

@app.route("/api/prescriptions/<int:prescription_id>", methods=["GET"])
@require_auth
def get_prescription(prescription_id):
    presc = Prescription.query.filter_by(id=prescription_id, user_id=request.user_id).first()
    if not presc:
        return jsonify({"error": "Prescription not found"}), 404
    return jsonify({"prescription": presc.to_dict()})

@app.route("/api/prescriptions/<int:prescription_id>", methods=["DELETE"])
@require_auth
def delete_prescription(prescription_id):
    presc = Prescription.query.filter_by(id=prescription_id, user_id=request.user_id).first()
    if not presc:
        return jsonify({"error": "Prescription not found"}), 404
    db.session.delete(presc)
    db.session.commit()
    return jsonify({"message": "Prescription deleted"})

@app.route("/api/medications", methods=["GET"])
@require_auth
def list_medications():
    medications = Medication.query.join(Prescription).filter(
        Prescription.user_id == request.user_id
    ).order_by(Medication.created_at.desc()).all()
    result = []
    for m in medications:
        d = m.to_dict()
        d["prescription_id"] = m.prescription_id
        presc = Prescription.query.get(m.prescription_id)
        d["diagnosis"] = presc.diagnosis if presc else None
        result.append(d)
    return jsonify({"medications": result})

@app.route("/api/medications/<int:medication_id>/log", methods=["POST"])
@require_auth
def log_medication(medication_id):
    med = Medication.query.get(medication_id)
    if not med:
        return jsonify({"error": "Medication not found"}), 404
    presc = Prescription.query.get(med.prescription_id)
    if not presc or presc.user_id != request.user_id:
        return jsonify({"error": "Unauthorized"}), 403

    data = request.get_json() or {}
    status = data.get("status", "taken")
    scheduled_time = data.get("scheduled_time")

    log = MedicationLog(
        medication_id=medication_id,
        user_id=request.user_id,
        status=status,
        scheduled_time=_parse_datetime(scheduled_time) if scheduled_time else datetime.now(timezone.utc),
        taken_at=datetime.now(timezone.utc) if status == "taken" else None,
        notes=data.get("notes", ""),
    )
    db.session.add(log)
    db.session.commit()
    return jsonify({"log": log.to_dict()}), 201

def _parse_datetime(dt_str):
    if not dt_str:
        return None
    try:
        return datetime.fromisoformat(dt_str)
    except (ValueError, TypeError):
        return None

@app.route("/api/medications/logs", methods=["GET"])
@require_auth
def get_medication_logs():
    medication_id = request.args.get("medication_id")
    from_date = request.args.get("from")
    to_date = request.args.get("to")

    query = MedicationLog.query.filter_by(user_id=request.user_id)
    if medication_id:
        query = query.filter_by(medication_id=int(medication_id))
    if from_date:
        query = query.filter(MedicationLog.scheduled_time >= _parse_datetime(from_date))
    if to_date:
        query = query.filter(MedicationLog.scheduled_time <= _parse_datetime(to_date))
    logs = query.order_by(MedicationLog.scheduled_time.desc()).all()
    return jsonify({"logs": [l.to_dict() for l in logs]})

@app.route("/api/medications/adherence", methods=["GET"])
@require_auth
def get_adherence():
    days = int(request.args.get("days", 7))
    from datetime import timedelta
    since = datetime.now(timezone.utc) - timedelta(days=days)

    total = MedicationLog.query.filter(
        MedicationLog.user_id == request.user_id,
        MedicationLog.scheduled_time >= since,
    ).count()
    taken = MedicationLog.query.filter(
        MedicationLog.user_id == request.user_id,
        MedicationLog.scheduled_time >= since,
        MedicationLog.status == "taken",
    ).count()
    missed = MedicationLog.query.filter(
        MedicationLog.user_id == request.user_id,
        MedicationLog.scheduled_time >= since,
        MedicationLog.status == "missed",
    ).count()

    adherence_rate = round((taken / total * 100), 1) if total > 0 else 0
    return jsonify({
        "days": days,
        "total": total,
        "taken": taken,
        "missed": missed,
        "skipped": total - taken - missed,
        "adherence_rate": adherence_rate,
    })

@app.route("/api/health-metrics", methods=["GET"])
@require_auth
def list_health_metrics():
    metrics = HealthMetric.query.filter_by(user_id=request.user_id).order_by(HealthMetric.measured_at.desc()).limit(100).all()
    return jsonify({"metrics": [m.to_dict() for m in metrics]})

@app.route("/api/health-metrics", methods=["POST"])
@require_auth
def create_health_metric():
    data = request.get_json()
    if not data or not data.get("metric_type") or data.get("value") is None:
        return jsonify({"error": "metric_type and value required"}), 400
    metric = HealthMetric(
        user_id=request.user_id,
        metric_type=data["metric_type"],
        value=float(data["value"]),
        unit=data.get("unit", ""),
        notes=data.get("notes", ""),
        measured_at=_parse_datetime(data.get("measured_at")) or datetime.now(timezone.utc),
    )
    db.session.add(metric)
    db.session.commit()
    return jsonify({"metric": metric.to_dict()}), 201

@app.route("/api/health-metrics/<int:metric_id>", methods=["DELETE"])
@require_auth
def delete_health_metric(metric_id):
    metric = HealthMetric.query.filter_by(id=metric_id, user_id=request.user_id).first()
    if not metric:
        return jsonify({"error": "Metric not found"}), 404
    db.session.delete(metric)
    db.session.commit()
    return jsonify({"message": "Metric deleted"})

@app.route("/api/family", methods=["GET"])
@require_auth
def list_family():
    members = FamilyMember.query.filter_by(user_id=request.user_id).all()
    return jsonify({"family_members": [m.to_dict() for m in members]})

@app.route("/api/family", methods=["POST"])
@require_auth
def add_family_member():
    data = request.get_json()
    if not data or not data.get("name"):
        return jsonify({"error": "Name required"}), 400
    member = FamilyMember(
        user_id=request.user_id,
        name=data["name"],
        relation=data.get("relation", ""),
        age=data.get("age"),
        blood_group=data.get("blood_group", ""),
        avatar_url=data.get("avatar_url", ""),
    )
    db.session.add(member)
    db.session.commit()
    return jsonify({"family_member": member.to_dict()}), 201

@app.route("/api/family/<int:member_id>", methods=["DELETE"])
@require_auth
def delete_family_member(member_id):
    member = FamilyMember.query.filter_by(id=member_id, user_id=request.user_id).first()
    if not member:
        return jsonify({"error": "Family member not found"}), 404
    db.session.delete(member)
    db.session.commit()
    return jsonify({"message": "Family member deleted"})

@app.route("/api/interactions/check", methods=["POST"])
@require_auth
def check_interactions():
    data = request.get_json()
    medications = data.get("medications", [])
    if not medications:
        return jsonify({"error": "Medications list required"}), 400

    local_results = check_interactions_local(medications)
    ai_results = []

    try:
        ai_results = check_interactions_ai(medications)
    except Exception as e:
        print(f"AI interaction check failed: {e}")

    all_results = local_results + [r for r in ai_results if r not in local_results]
    return jsonify({"interactions": all_results})

@app.route("/api/export/<int:prescription_id>/pdf", methods=["GET"])
@require_auth
def export_prescription_pdf(prescription_id):
    presc = Prescription.query.filter_by(id=prescription_id, user_id=request.user_id).first()
    if not presc:
        return jsonify({"error": "Prescription not found"}), 404

    try:
        from weasyprint import HTML
        html = _prescription_to_html(presc)
        pdf_path = os.path.join(UPLOAD_FOLDER, f"prescription_{prescription_id}.pdf")
        HTML(string=html).write_pdf(pdf_path)
        return send_file(pdf_path, as_attachment=True, download_name=f"prescription_{prescription_id}.pdf")
    except ImportError:
        from fpdf import FPDF
        pdf = FPDF()
        pdf.add_page()
        pdf.set_font("Arial", size=12)
        pdf.cell(200, 10, text=f"Prescription - {presc.patient_name or 'Unknown'}", new_x="LMARGIN", new_y="NEXT", align="C")
        pdf_path = os.path.join(UPLOAD_FOLDER, f"prescription_{prescription_id}.pdf")
        pdf.output(pdf_path)
        return send_file(pdf_path, as_attachment=True, download_name=f"prescription_{prescription_id}.pdf")

def _prescription_to_html(presc):
    meds_html = ""
    for m in presc.medications.all():
        meds_html += f"""
        <div style="border:1px solid #ddd; border-radius:8px; padding:12px; margin-bottom:8px;">
            <strong>{m.medicine_name}</strong><br/>
            Dosage: {m.dosage} | Duration: {m.duration_days} days | Total doses: {m.total_doses}<br/>
            Purpose: {m.purpose or 'N/A'}
        </div>
        """
    precautions = "".join(f"<li>{p}</li>" for p in (presc.disease_precautions or []))
    return f"""
    <html>
    <head><meta charset="utf-8"/><style>body {{ font-family: Arial, sans-serif; padding: 40px; }}</style></head>
    <body>
        <h1 style="color:#4361EE;">MediSnap Prescription</h1>
        <hr/>
        <h2>Patient: {presc.patient_name or 'Unknown'}</h2>
        <p>Age: {presc.age or 'N/A'} | Gender: {presc.gender or 'N/A'} | Date: {presc.prescription_date or 'N/A'}</p>
        <p>Doctor: {presc.doctor_name or 'N/A'}</p>
        <h3>Diagnosis: {presc.diagnosis or 'N/A'}</h3>
        <p>{presc.disease_summary or ''}</p>
        <h4>Precautions:</h4>
        <ul>{precautions}</ul>
        <h3>Medications</h3>
        {meds_html}
        <hr/>
        <p style="color:#666;">Generated by MediSnap - {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M')}</p>
    </body>
    </html>
    """

@app.route("/api/search/medications", methods=["GET"])
@require_auth
def search_medications():
    query = request.args.get("q", "").strip()
    if len(query) < 2:
        return jsonify({"medications": []})
    meds = Medication.query.filter(
        Medication.medicine_name.ilike(f"%{query}%")
    ).limit(20).all()
    return jsonify({"medications": [m.to_dict() for m in meds]})

@app.route("/api/stats", methods=["GET"])
@require_auth
def get_stats():
    user_id = request.user_id
    total_prescriptions = Prescription.query.filter_by(user_id=user_id).count()
    total_medications = Medication.query.join(Prescription).filter(Prescription.user_id == user_id).count()
    total_uploads = Upload.query.filter_by(user_id=user_id).count()
    active_medications = Medication.query.join(Prescription).filter(
        Prescription.user_id == user_id,
        Medication.duration_days.isnot(None),
    ).count()
    return jsonify({
        "total_prescriptions": total_prescriptions,
        "total_medications": total_medications,
        "total_uploads": total_uploads,
        "active_medications": active_medications,
    })

@app.route("/api/prescriptions/<int:prescription_id>/reminders", methods=["PUT"])
@require_auth
def update_reminders(prescription_id):
    presc = Prescription.query.filter_by(id=prescription_id, user_id=request.user_id).first()
    if not presc:
        return jsonify({"error": "Prescription not found"}), 404
    data = request.get_json()
    if "times" in data:
        presc.reminder_times = data["times"]
    db.session.commit()
    return jsonify({"prescription": presc.to_dict()})

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    port = int(os.getenv("PORT", 5002))
    app.run(debug=True, host="0.0.0.0", port=port)
