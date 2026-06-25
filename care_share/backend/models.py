from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timezone
import json

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    display_name = db.Column(db.String(255))
    avatar_url = db.Column(db.Text)
    blood_group = db.Column(db.String(5))
    age = db.Column(db.Integer)
    sex = db.Column(db.String(10))
    height = db.Column(db.String(10))
    weight = db.Column(db.Float)
    phone = db.Column(db.String(20))
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    uploads = db.relationship("Upload", backref="user", lazy="dynamic")
    prescriptions = db.relationship("Prescription", backref="user", lazy="dynamic")
    medication_logs = db.relationship("MedicationLog", backref="user", lazy="dynamic")
    health_metrics = db.relationship("HealthMetric", backref="user", lazy="dynamic")
    family_members = db.relationship("FamilyMember", backref="user", lazy="dynamic")

    def to_dict(self):
        return {
            "id": self.id,
            "email": self.email,
            "display_name": self.display_name,
            "avatar_url": self.avatar_url,
            "blood_group": self.blood_group,
            "age": self.age,
            "sex": self.sex,
            "height": self.height,
            "weight": self.weight,
            "phone": self.phone,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

class Upload(db.Model):
    __tablename__ = "uploads"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    file_name = db.Column(db.String(255))
    image_path = db.Column(db.Text)
    raw_ocr_text = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    prescriptions = db.relationship("Prescription", backref="upload", lazy="dynamic")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "file_name": self.file_name,
            "image_path": self.image_path,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

class Prescription(db.Model):
    __tablename__ = "prescriptions"
    id = db.Column(db.Integer, primary_key=True)
    upload_id = db.Column(db.Integer, db.ForeignKey("uploads.id"), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    patient_name = db.Column(db.String(255))
    age = db.Column(db.Integer)
    gender = db.Column(db.String(20))
    prescription_date = db.Column(db.Date)
    doctor_name = db.Column(db.String(255))
    diagnosis = db.Column(db.String(500))
    disease_summary = db.Column(db.Text)
    disease_precautions = db.Column(db.JSON)
    additional_notes = db.Column(db.Text)
    reminder_times = db.Column(db.JSON)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    medications = db.relationship("Medication", backref="prescription", lazy="dynamic", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "upload_id": self.upload_id,
            "user_id": self.user_id,
            "patient_name": self.patient_name,
            "age": self.age,
            "gender": self.gender,
            "prescription_date": self.prescription_date.isoformat() if self.prescription_date else None,
            "doctor_name": self.doctor_name,
            "diagnosis": self.diagnosis,
            "disease_info": {
                "summary": self.disease_summary,
                "precautions": self.disease_precautions or [],
            },
            "medications": [m.to_dict() for m in self.medications.all()],
            "reminders": {
                "enabled": bool(self.reminder_times),
                "times": self.reminder_times or [],
            },
            "additional_notes": self.additional_notes,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

class Medication(db.Model):
    __tablename__ = "medications"
    id = db.Column(db.Integer, primary_key=True)
    prescription_id = db.Column(db.Integer, db.ForeignKey("prescriptions.id"), nullable=False)
    medicine_name = db.Column(db.String(255))
    dosage = db.Column(db.String(100))
    duration_days = db.Column(db.Integer)
    total_doses = db.Column(db.Integer)
    purpose = db.Column(db.Text)
    notes = db.Column(db.Text)
    side_effects = db.Column(db.JSON)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    logs = db.relationship("MedicationLog", backref="medication", lazy="dynamic", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "prescription_id": self.prescription_id,
            "medicine_name": self.medicine_name,
            "dosage": self.dosage,
            "duration_days": self.duration_days,
            "total_doses": self.total_doses,
            "purpose": self.purpose,
            "notes": self.notes,
            "side_effects": self.side_effects or [],
        }

class MedicationLog(db.Model):
    __tablename__ = "medication_logs"
    id = db.Column(db.Integer, primary_key=True)
    medication_id = db.Column(db.Integer, db.ForeignKey("medications.id"), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    scheduled_time = db.Column(db.DateTime)
    taken_at = db.Column(db.DateTime)
    status = db.Column(db.String(20), default="pending")
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "medication_id": self.medication_id,
            "user_id": self.user_id,
            "scheduled_time": self.scheduled_time.isoformat() if self.scheduled_time else None,
            "taken_at": self.taken_at.isoformat() if self.taken_at else None,
            "status": self.status,
            "notes": self.notes,
        }

class HealthMetric(db.Model):
    __tablename__ = "health_metrics"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    metric_type = db.Column(db.String(50))
    value = db.Column(db.Float)
    unit = db.Column(db.String(20))
    notes = db.Column(db.Text)
    measured_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "metric_type": self.metric_type,
            "value": self.value,
            "unit": self.unit,
            "notes": self.notes,
            "measured_at": self.measured_at.isoformat() if self.measured_at else None,
        }

class FamilyMember(db.Model):
    __tablename__ = "family_members"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    name = db.Column(db.String(255))
    relation = db.Column(db.String(100))
    age = db.Column(db.Integer)
    blood_group = db.Column(db.String(5))
    avatar_url = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "name": self.name,
            "relation": self.relation,
            "age": self.age,
            "blood_group": self.blood_group,
            "avatar_url": self.avatar_url,
        }

class DrugInteraction(db.Model):
    __tablename__ = "drug_interactions"
    id = db.Column(db.Integer, primary_key=True)
    drug_a = db.Column(db.String(255), nullable=False)
    drug_b = db.Column(db.String(255), nullable=False)
    severity = db.Column(db.String(20))
    description = db.Column(db.Text)
    recommendation = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id,
            "drug_a": self.drug_a,
            "drug_b": self.drug_b,
            "severity": self.severity,
            "description": self.description,
            "recommendation": self.recommendation,
        }
