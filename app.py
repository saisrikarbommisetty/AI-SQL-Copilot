from flask import Flask, render_template, request, jsonify

from chatbot.sql_generator import generate_sql
from chatbot.validator import validate_sql

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate():

    data = request.get_json()

    prompt = data.get("prompt", "")

    sql_query = generate_sql(prompt)

    valid = validate_sql(sql_query)

    return jsonify({
        "sql": sql_query,
        "valid": valid
    })


if __name__ == "__main__":
    app.run(debug=True)