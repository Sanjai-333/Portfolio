
from flask import Flask, render_template, request, jsonify
from openpyxl import Workbook, load_workbook
from datetime import datetime
from pathlib import Path
import re

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 16 * 1024

DATA_FOLDER = Path("data")
EXCEL_FILE = DATA_FOLDER / "contacts.xlsx"

DATA_FOLDER.mkdir(exist_ok=True)


# Create Excel file automatically
def create_excel():

    if not EXCEL_FILE.exists():

        workbook = Workbook()
        sheet = workbook.active
        sheet.title = "Messages"

        sheet.append([
            "Date",
            "Name",
            "Email",
            "Subject",
            "Message"
        ])

        workbook.save(EXCEL_FILE)


# Save visitor details into Excel
def save_message(name, email, subject, message):

    create_excel()

    workbook = load_workbook(EXCEL_FILE)
    sheet = workbook["Messages"]

    sheet.append([
        datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        name,
        email,
        subject,
        message
    ])

    workbook.save(EXCEL_FILE)


# Home page
@app.route("/")
def home():
    return render_template("index.html")


# Contact form
@app.route("/contact", methods=["POST"])
def contact():

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    subject = str(data.get("subject", "")).strip()
    message = str(data.get("message", "")).strip()

    # Basic spam honeypot
    if data.get("website"):
        return jsonify({
            "success": True,
            "message": "Message received!"
        })

    # Validate fields
    if not all([name, email, subject, message]):
        return jsonify({
            "success": False,
            "message": "Please fill in all fields."
        }), 400

    if len(name) > 100 or len(email) > 254:
        return jsonify({
            "success": False,
            "message": "Please check your details."
        }), 400

    if len(subject) > 150 or len(message) > 3000:
        return jsonify({
            "success": False,
            "message": "Your message is too long."
        }), 400

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify({
            "success": False,
            "message": "Please enter a valid email address."
        }), 400

    try:
        save_message(name, email, subject, message)

        return jsonify({
            "success": True,
            "message": "Thank you! Your message has been received."
        })

    except Exception:
        app.logger.exception("Could not save contact message")

        return jsonify({
            "success": False,
            "message": "Something went wrong. Please try again later."
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
