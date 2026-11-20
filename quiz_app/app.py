import random
from flask import Flask, render_template, request, redirect, url_for, flash, session

from database import init_db, get_connection, get_setting, set_setting

app = Flask(__name__)
app.secret_key = "J6si5npWjwi09aqwNe0p4MwMjnhDPkky-76TyF-gSsw="  # change before deploying

init_db()


# ---------- helpers ----------

def fetch_all_questions():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM questions ORDER BY order_index ASC").fetchall()
    conn.close()
    return rows


def fetch_question(qid):
    conn = get_connection()
    row = conn.execute("SELECT * FROM questions WHERE id = ?", (qid,)).fetchone()
    conn.close()
    return row


def max_order_index():
    conn = get_connection()
    row = conn.execute("SELECT MAX(order_index) AS m FROM questions").fetchone()
    conn.close()
    return row["m"] if row["m"] is not None else -1


# ---------- quiz-taking routes ----------

@app.route("/")
def home():
    all_questions = fetch_all_questions()
    total_available = len(all_questions)

    try:
        num_questions = int(get_setting("num_questions", total_available))
    except (TypeError, ValueError):
        num_questions = total_available
    num_questions = max(0, min(num_questions, total_available))

    randomize = get_setting("randomize", "0") == "1"

    questions = list(all_questions)
    if randomize:
        random.shuffle(questions)
    questions = questions[:num_questions]

    quiz_title = get_setting("quiz_title", "Python Basics Knowledge Check")

    return render_template(
        "index.html",
        questions=questions,
        quiz_title=quiz_title,
        total_available=total_available
    )


@app.route("/submit", methods=["POST"])
def submit():
    question_ids = request.form.getlist("question_id")
    results = []
    score = 0

    for qid in question_ids:
        q = fetch_question(int(qid))
        if q is None:
            continue
        user_answer = request.form.get(f"answer_{qid}")
        is_correct = user_answer is not None and int(user_answer) == q["correct_option"]
        if is_correct:
            score += 1

        options = [q["option1"], q["option2"], q["option3"], q["option4"]]
        results.append({
            "question": q["question"],
            "options": options,
            "correct_option": q["correct_option"],
            "correct_text": options[q["correct_option"] - 1],
            "user_option": int(user_answer) if user_answer else None,
            "user_text": options[int(user_answer) - 1] if user_answer else "No answer",
            "is_correct": is_correct,
            "explanation": q["explanation"],
        })

    total = len(results)
    quiz_title = get_setting("quiz_title", "Python Basics Knowledge Check")

    if total == 0:
        feedback = "No questions were available for this quiz."
    elif score == total:
        feedback = "Outstanding! You have a solid grasp of the basics."
    elif score / total >= 0.6:
        feedback = "Good job! A quick review of the missed topics will make you perfect."
    else:
        feedback = "Keep practicing! Focus on the core concepts you missed."

    return render_template(
        "result.html",
        results=results,
        score=score,
        total=total,
        feedback=feedback,
        quiz_title=quiz_title
    )


# ---------- admin routes ----------

@app.route("/admin")
def admin():
    questions = fetch_all_questions()
    num_questions = get_setting("num_questions", len(questions))
    quiz_title = get_setting("quiz_title", "Python Basics Knowledge Check")
    randomize = get_setting("randomize", "0") == "1"
    return render_template(
        "admin.html",
        questions=questions,
        num_questions=num_questions,
        total_available=len(questions),
        quiz_title=quiz_title,
        randomize=randomize
    )


@app.route("/admin/settings", methods=["POST"])
def admin_settings():
    total = len(fetch_all_questions())

    quiz_title = request.form.get("quiz_title", "").strip() or "Python Basics Knowledge Check"

    try:
        num_questions = int(request.form.get("num_questions", total))
    except ValueError:
        num_questions = total
    num_questions = max(1, min(num_questions, total)) if total > 0 else 0

    randomize = "1" if request.form.get("randomize") == "on" else "0"

    set_setting("quiz_title", quiz_title)
    set_setting("num_questions", num_questions)
    set_setting("randomize", randomize)

    flash("Settings updated.", "success")
    return redirect(url_for("admin"))


@app.route("/admin/add", methods=["GET", "POST"])
def admin_add():
    if request.method == "POST":
        _save_question(new=True)
        flash("Question added.", "success")
        return redirect(url_for("admin"))

    return render_template("admin_form.html", question=None, action_url=url_for("admin_add"))


@app.route("/admin/edit/<int:qid>", methods=["GET", "POST"])
def admin_edit(qid):
    question = fetch_question(qid)
    if question is None:
        flash("Question not found.", "error")
        return redirect(url_for("admin"))

    if request.method == "POST":
        _save_question(new=False, qid=qid)
        flash("Question updated.", "success")
        return redirect(url_for("admin"))

    return render_template("admin_form.html", question=question, action_url=url_for("admin_edit", qid=qid))


def _save_question(new, qid=None):
    question_text = request.form.get("question", "").strip()
    option1 = request.form.get("option1", "").strip()
    option2 = request.form.get("option2", "").strip()
    option3 = request.form.get("option3", "").strip()
    option4 = request.form.get("option4", "").strip()
    correct_option = int(request.form.get("correct_option", 1))
    explanation = request.form.get("explanation", "").strip()

    conn = get_connection()
    if new:
        order_index = max_order_index() + 1
        conn.execute("""
            INSERT INTO questions
                (question, option1, option2, option3, option4, correct_option, explanation, order_index)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (question_text, option1, option2, option3, option4, correct_option, explanation, order_index))
    else:
        conn.execute("""
            UPDATE questions
            SET question = ?, option1 = ?, option2 = ?, option3 = ?, option4 = ?,
                correct_option = ?, explanation = ?
            WHERE id = ?
        """, (question_text, option1, option2, option3, option4, correct_option, explanation, qid))
    conn.commit()
    conn.close()


@app.route("/admin/delete/<int:qid>", methods=["POST"])
def admin_delete(qid):
    conn = get_connection()
    conn.execute("DELETE FROM questions WHERE id = ?", (qid,))
    conn.commit()
    conn.close()

    # Clamp num_questions setting if it now exceeds total
    total = len(fetch_all_questions())
    try:
        current = int(get_setting("num_questions", total))
    except (TypeError, ValueError):
        current = total
    if current > total:
        set_setting("num_questions", total)

    flash("Question deleted.", "success")
    return redirect(url_for("admin"))


@app.route("/admin/reorder/<int:qid>/<direction>", methods=["POST"])
def admin_reorder(qid, direction):
    questions = fetch_all_questions()
    ids_in_order = [q["id"] for q in questions]

    if qid not in ids_in_order:
        return redirect(url_for("admin"))

    idx = ids_in_order.index(qid)
    if direction == "up" and idx > 0:
        swap_idx = idx - 1
    elif direction == "down" and idx < len(ids_in_order) - 1:
        swap_idx = idx + 1
    else:
        return redirect(url_for("admin"))

    conn = get_connection()
    q_a = questions[idx]
    q_b = questions[swap_idx]
    conn.execute("UPDATE questions SET order_index = ? WHERE id = ?", (q_b["order_index"], q_a["id"]))
    conn.execute("UPDATE questions SET order_index = ? WHERE id = ?", (q_a["order_index"], q_b["id"]))
    conn.commit()
    conn.close()

    return redirect(url_for("admin"))


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=app.config["DEBUG"])
