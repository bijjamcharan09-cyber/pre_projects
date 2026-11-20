import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "quiz.db")

SEED_QUESTIONS = [
    {
        "question": "Which of the following data types is immutable in Python?",
        "option1": "List",
        "option2": "Dictionary",
        "option3": "Set",
        "option4": "Tuple",
        "correct_option": 4,
        "explanation": "Tuples cannot be modified after creation, whereas lists, dictionaries, and sets are mutable."
    },
    {
        "question": "What is the output of: print(type([]))?",
        "option1": "<class 'list'>",
        "option2": "<class 'array'>",
        "option3": "<type 'list'>",
        "option4": "list",
        "correct_option": 1,
        "explanation": "Python represents the list data type internally as <class 'list'>."
    },
    {
        "question": "How do you correctly define a function in Python?",
        "option1": "function myFunc():",
        "option2": "def myFunc():",
        "option3": "create myFunc():",
        "option4": "def myFunc:",
        "correct_option": 2,
        "explanation": "The 'def' keyword is used to declare a function, followed by the function name and parentheses."
    },
    {
        "question": "What does the expression 'Hello World'[::-1] do?",
        "option1": "Throws an error",
        "option2": "Prints the first and last character",
        "option3": "Reverses the string",
        "option4": "Removes spaces",
        "correct_option": 3,
        "explanation": "Slicing with a step of -1 [::-1] iterates through the sequence backwards, reversing it."
    },
    {
        "question": "Which method is used to add an element to the end of a list?",
        "option1": "insert()",
        "option2": "add()",
        "option3": "extend()",
        "option4": "append()",
        "correct_option": 4,
        "explanation": "append() adds a single item to the end of a list. extend() adds iterable elements, and insert() adds at a specific index."
    }
]


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            question TEXT NOT NULL,
            option1 TEXT NOT NULL,
            option2 TEXT NOT NULL,
            option3 TEXT NOT NULL,
            option4 TEXT NOT NULL,
            correct_option INTEGER NOT NULL CHECK(correct_option BETWEEN 1 AND 4),
            explanation TEXT NOT NULL DEFAULT '',
            order_index INTEGER NOT NULL
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        )
    """)

    # Seed questions only if table is empty
    cur.execute("SELECT COUNT(*) AS c FROM questions")
    if cur.fetchone()["c"] == 0:
        for i, q in enumerate(SEED_QUESTIONS):
            cur.execute("""
                INSERT INTO questions
                    (question, option1, option2, option3, option4, correct_option, explanation, order_index)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                q["question"], q["option1"], q["option2"], q["option3"], q["option4"],
                q["correct_option"], q["explanation"], i
            ))

    # Default setting: number of questions per quiz = all seeded questions
    cur.execute("SELECT COUNT(*) AS c FROM settings WHERE key = 'num_questions'")
    if cur.fetchone()["c"] == 0:
        cur.execute("INSERT INTO settings (key, value) VALUES ('num_questions', ?)",
                     (str(len(SEED_QUESTIONS)),))

    # Default setting: quiz title
    cur.execute("SELECT COUNT(*) AS c FROM settings WHERE key = 'quiz_title'")
    if cur.fetchone()["c"] == 0:
        cur.execute("INSERT INTO settings (key, value) VALUES ('quiz_title', ?)",
                     ("Python Basics Knowledge Check",))

    # Default setting: randomize order for quiz takers (0/1)
    cur.execute("SELECT COUNT(*) AS c FROM settings WHERE key = 'randomize'")
    if cur.fetchone()["c"] == 0:
        cur.execute("INSERT INTO settings (key, value) VALUES ('randomize', '0')")

    conn.commit()
    conn.close()


def get_setting(key, default=None):
    conn = get_connection()
    row = conn.execute("SELECT value FROM settings WHERE key = ?", (key,)).fetchone()
    conn.close()
    if row is None:
        return default
    return row["value"]


def set_setting(key, value):
    conn = get_connection()
    conn.execute("""
        INSERT INTO settings (key, value) VALUES (?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
    """, (key, str(value)))
    conn.commit()
    conn.close()
