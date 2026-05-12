from flask import Flask, request, jsonify
from extractor import extract_text
from matcher import compute_score
import re

app = Flask(__name__)


# ─────────────────────────────────────────────────────────────────────────────
# POST /match
# Embedding-based CV <-> Job matching (all-mpnet-base-v2)
# ─────────────────────────────────────────────────────────────────────────────
@app.route("/match", methods=["POST"])
def match():
    data = request.get_json()
    required_fields = ["cv_path", "job_title", "job_description", "required_skills"]
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"Missing field: {field}"}), 400
    try:
        cv_text = extract_text(data["cv_path"])
        score   = compute_score(cv_text, data["job_title"], data["job_description"], data["required_skills"])
        return jsonify({"score": score}), 200
    except FileNotFoundError as e:
        return jsonify({"error": str(e)}), 404
    except Exception as e:
        return jsonify({"error": "Internal error: " + str(e)}), 500


# ─────────────────────────────────────────────────────────────────────────────
# POST /analyze-cv
# ATS compatibility score, overall score, strengths, extracted skills
# Body: { cv_path, job_description?, required_skills? }
# ─────────────────────────────────────────────────────────────────────────────
@app.route("/analyze-cv", methods=["POST"])
def analyze_cv():
    data    = request.get_json()
    cv_path = data.get("cv_path")
    if not cv_path:
        return jsonify({"error": "Missing cv_path"}), 400

    try:
        cv_text    = extract_text(cv_path)
        job_desc   = data.get("job_description", "")
        job_skills = data.get("required_skills", [])
        text_lower = cv_text.lower()

        # ATS checks
        has_email    = bool(re.search(r'[\w.+-]+@[\w-]+\.\w+', cv_text))
        has_phone    = bool(re.search(r'\+?\d[\d\s\-().]{7,}', cv_text))
        has_linkedin = "linkedin" in text_lower
        has_sections = sum(1 for kw in ["experience","education","skills","summary","project"]
                          if kw in text_lower)

        ats_issues = []
        if not has_email:    ats_issues.append("No email address detected")
        if not has_phone:    ats_issues.append("No phone number detected")
        if not has_linkedin: ats_issues.append("LinkedIn profile not mentioned")
        if has_sections < 3: ats_issues.append("Fewer than 3 standard sections found")
        if len(cv_text) < 300: ats_issues.append("CV text appears too short")

        ats_score = max(0, 100 - len(ats_issues) * 15)

        # Skill extraction
        COMMON_SKILLS = [
            "python","javascript","typescript","java","c++","c#","go","rust","ruby","php",
            "react","vue","angular","node.js","express","django","flask","fastapi","spring",
            "sql","mysql","postgresql","mongodb","redis","elasticsearch",
            "aws","azure","gcp","docker","kubernetes","terraform","jenkins",
            "machine learning","deep learning","nlp","tensorflow","pytorch","scikit-learn",
            "pandas","numpy","tableau","power bi",
            "html","css","sass","tailwind","bootstrap","figma",
            "git","linux","bash","rest api","graphql","microservices","agile","scrum",
        ]
        found_skills   = [s for s in COMMON_SKILLS if s in text_lower]
        matched_skills = [s for s in job_skills if s.lower() in text_lower] if job_skills else []
        missing_skills = [s for s in job_skills if s.lower() not in text_lower] if job_skills else []

        # Overall score
        if job_desc:
            semantic = compute_score(cv_text, "", job_desc, job_skills)
            overall  = round(0.7 * semantic + 0.3 * ats_score, 1)
        else:
            overall  = min(round(ats_score * 0.9 + min(len(found_skills) * 3, 40), 1), 100.0)

        # Strengths
        strengths = []
        if has_email and has_phone: strengths.append("Contact information is complete")
        if len(found_skills) >= 5:  strengths.append(f"{len(found_skills)} technical skills detected")
        if has_linkedin:            strengths.append("LinkedIn profile referenced")
        if has_sections >= 4:       strengths.append("Well-structured with multiple sections")
        if len(cv_text) > 600:      strengths.append("Sufficient content depth")
        if matched_skills:          strengths.append(f"Matches {len(matched_skills)} required skills")
        if not strengths:           strengths.append("CV was successfully parsed")

        return jsonify({
            "overall_score":  overall,
            "ats_score":      ats_score,
            "ats_issues":     ats_issues,
            "found_skills":   found_skills,
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "strengths":      strengths,
            "word_count":     len(cv_text.split()),
        }), 200

    except FileNotFoundError as e:
        return jsonify({"error": str(e)}), 404
    except Exception as e:
        return jsonify({"error": "Internal error: " + str(e)}), 500


# ─────────────────────────────────────────────────────────────────────────────
# POST /skill-gap
# Readiness score + missing skills + timeline
# Body: { cv_path, required_skills, job_title }
# ─────────────────────────────────────────────────────────────────────────────
@app.route("/skill-gap", methods=["POST"])
def skill_gap():
    data           = request.get_json()
    cv_path        = data.get("cv_path")
    required_skills = data.get("required_skills", [])

    if not cv_path:
        return jsonify({"error": "Missing cv_path"}), 400

    try:
        cv_text    = extract_text(cv_path)
        text_lower = cv_text.lower()
        present    = [s for s in required_skills if s.lower() in text_lower]
        missing    = [s for s in required_skills if s.lower() not in text_lower]
        readiness  = round((len(present) / max(len(required_skills), 1)) * 100, 1)

        if readiness >= 80:
            label, timeline = "Ready to Apply", "0-1 months"
        elif readiness >= 60:
            label, timeline = "Mostly Ready", "1-3 months"
        elif readiness >= 40:
            label, timeline = "Partially Ready", "3-6 months"
        else:
            label, timeline = "Significant Gaps", "6-12 months"

        return jsonify({
            "readiness_score": readiness,
            "readiness_label": label,
            "timeline":        timeline,
            "present_skills":  present,
            "missing_skills":  missing,
            "total_required":  len(required_skills),
        }), 200

    except FileNotFoundError as e:
        return jsonify({"error": str(e)}), 404
    except Exception as e:
        return jsonify({"error": "Internal error: " + str(e)}), 500


# ─────────────────────────────────────────────────────────────────────────────
# GET /health
# ─────────────────────────────────────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "Flask AI engine is running.", "version": "v9"}), 200


if __name__ == "__main__":
    app.run(port=5000, debug=True)
