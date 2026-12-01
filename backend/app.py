import os
import re
from datetime import datetime, date
from flask import Flask, request, jsonify
from flask_cors import CORS
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

DATABASE_URL = os.getenv("DATABASE_URL")

ALLOWED_GENDERS = {"Male", "Female", "Other"}
ALLOWED_WARDS = {"General Ward", "ICU", "Emergency", "Pediatric", "Maternity", "Surgical"}
ALLOWED_DEPARTMENTS = {"Cardiology", "Neurology", "Orthopedics", "General Medicine", "Pediatrics", "Oncology"}
ALLOWED_DOCTORS = {
    "Dr. Aarav Sharma",
    "Dr. Priya Nair",
    "Dr. Rohan Kulkarni",
    "Dr. Sneha Reddy",
    "Dr. Vikram Joshi",
}
ALLOWED_STATUSES = {"Admitted", "Discharged"}


def get_db_connection():
    if not DATABASE_URL:
        raise RuntimeError("DATABASE_URL environment variable is not set.")
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)


def serialize_patient(row):
    item = dict(row)
    if isinstance(item.get("admission_date"), (date, datetime)):
        item["admission_date"] = item["admission_date"].strftime("%Y-%m-%d")
    if isinstance(item.get("created_at"), datetime):
        item["created_at"] = item["created_at"].isoformat()
    return item


def validate_patient_payload(data, is_edit=False):
    if not isinstance(data, dict):
        return "Invalid JSON payload."

    # 1. Name: required, letters and spaces only
    name = str(data.get("name", "")).strip()
    if not name:
        return "Patient name is required."
    if not re.fullmatch(r"[A-Za-z\s]+", name):
        return "Name must contain letters and spaces only."

    # 2. Age: required, integer between 0 and 120
    age_raw = data.get("age")
    if age_raw is None or str(age_raw).strip() == "":
        return "Age is required."
    try:
        if isinstance(age_raw, bool):
            raise ValueError()
        age = int(age_raw)
        if float(age_raw) != age:
            raise ValueError()
    except (ValueError, TypeError):
        return "Age must be a valid whole number."
    if age < 0 or age > 120:
        return "Age must be between 0 and 120."

    # 3. Dropdown selections
    gender = str(data.get("gender", "")).strip()
    if gender not in ALLOWED_GENDERS:
        return "Please select a valid Gender from the list."

    ward = str(data.get("ward", "")).strip()
    if ward not in ALLOWED_WARDS:
        return "Please select a valid Ward from the list."

    department = str(data.get("department", "")).strip()
    if department not in ALLOWED_DEPARTMENTS:
        return "Please select a valid Department from the list."

    doctor = str(data.get("doctor", "")).strip()
    if doctor not in ALLOWED_DOCTORS:
        return "Please select a valid Doctor from the list."

    # 4. Admission Date: required, cannot be a future date
    admission_date_str = str(data.get("admission_date", "")).strip()
    if not admission_date_str:
        return "Admission date is required."
    try:
        parsed_date = datetime.strptime(admission_date_str, "%Y-%m-%d").date()
    except ValueError:
        return "Admission date must be in YYYY-MM-DD format."
    if parsed_date > date.today():
        return "Admission date cannot be a future date."

    # 5. Status validation
    status = str(data.get("status", "Admitted")).strip() or "Admitted"
    if status not in ALLOWED_STATUSES:
        return "Status must be either 'Admitted' or 'Discharged'."

    return None


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok"}), 200


@app.route("/api/patients", methods=["GET"])
def get_patients():
    search = request.args.get("search", "").strip()
    ward = request.args.get("ward", "").strip()
    department = request.args.get("department", "").strip()
    doctor = request.args.get("doctor", "").strip()

    query = "SELECT * FROM patients WHERE 1=1"
    params = []

    if search:
        query += " AND LOWER(name) LIKE %s"
        params.append(f"%{search.lower()}%")
    if ward:
        query += " AND ward = %s"
        params.append(ward)
    if department:
        query += " AND department = %s"
        params.append(department)
    if doctor:
        query += " AND doctor = %s"
        params.append(doctor)

    query += " ORDER BY id DESC"

    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(query, params)
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return jsonify([serialize_patient(r) for r in rows]), 200
    except Exception as e:
        return jsonify({"error": f"Database error: {str(e)}"}), 500


@app.route("/api/patients", methods=["POST"])
def create_patient():
    data = request.get_json(silent=True)
    error = validate_patient_payload(data)
    if error:
        return jsonify({"error": error, "message": error}), 400

    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO patients (name, age, gender, ward, department, doctor, admission_date, status)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING *;
            """,
            (
                data["name"].strip(),
                int(data["age"]),
                data["gender"].strip(),
                data["ward"].strip(),
                data["department"].strip(),
                data["doctor"].strip(),
                data["admission_date"].strip(),
                (data.get("status") or "Admitted").strip(),
            ),
        )
        new_patient = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        return jsonify(serialize_patient(new_patient)), 201
    except Exception as e:
        return jsonify({"error": f"Failed to create patient: {str(e)}"}), 500


@app.route("/api/patients/<int:patient_id>", methods=["PUT"])
def update_patient(patient_id):
    data = request.get_json(silent=True)
    error = validate_patient_payload(data, is_edit=True)
    if error:
        return jsonify({"error": error, "message": error}), 400

    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            """
            UPDATE patients
            SET name = %s, age = %s, gender = %s, ward = %s,
                department = %s, doctor = %s, admission_date = %s, status = %s
            WHERE id = %s
            RETURNING *;
            """,
            (
                data["name"].strip(),
                int(data["age"]),
                data["gender"].strip(),
                data["ward"].strip(),
                data["department"].strip(),
                data["doctor"].strip(),
                data["admission_date"].strip(),
                data["status"].strip(),
                patient_id,
            ),
        )
        updated = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        if not updated:
            return jsonify({"error": "Patient not found."}), 404
        return jsonify(serialize_patient(updated)), 200
    except Exception as e:
        return jsonify({"error": f"Failed to update patient: {str(e)}"}), 500


@app.route("/api/patients/<int:patient_id>/discharge", methods=["PATCH"])
def discharge_patient(patient_id):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(
            """
            UPDATE patients
            SET status = 'Discharged'
            WHERE id = %s
            RETURNING *;
            """,
            (patient_id,),
        )
        updated = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        if not updated:
            return jsonify({"error": "Patient not found."}), 404
        return jsonify(serialize_patient(updated)), 200
    except Exception as e:
        return jsonify({"error": f"Failed to discharge patient: {str(e)}"}), 500


@app.route("/api/patients/<int:patient_id>", methods=["DELETE"])
def delete_patient(patient_id):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("DELETE FROM patients WHERE id = %s RETURNING id;", (patient_id,))
        deleted = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        if not deleted:
            return jsonify({"error": "Patient not found."}), 404
        return jsonify({"message": "Patient deleted successfully.", "id": patient_id}), 200
    except Exception as e:
        return jsonify({"error": f"Failed to delete patient: {str(e)}"}), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)