from flask import Flask, jsonify, request, render_template
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

horarios = []

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/horarios", methods=["GET"])
def listar():
    return jsonify(horarios)

@app.route("/horarios", methods=["POST"])
def adicionar():
    dados = request.json

    if not dados.get("nome") or not dados.get("horario"):
        return jsonify({"erro": "Nome e horário são obrigatórios!"}), 400

    horarios.append({
        "nome": dados["nome"],
        "turma": dados.get("turma", "Ballet Infantil"),
        "dia": dados.get("dia", "Segunda-feira"),
        "horario": dados["horario"],
        "confirmado": False
    })
    return jsonify({"mensagem": f'Aluno "{dados["nome"]}" agendado com sucesso!'}), 201

@app.route("/horarios/<int:index>", methods=["PUT"])
def editar(index):
    if not (0 <= index < len(horarios)):
        return jsonify({"erro": "Agendamento não encontrado!"}), 404

    dados = request.json
    horarios[index].update({
        "nome": dados.get("nome", horarios[index]["nome"]),
        "turma": dados.get("turma", horarios[index]["turma"]),
        "dia": dados.get("dia", horarios[index]["dia"]),
        "horario": dados.get("horario", horarios[index]["horario"]),
    })
    return jsonify({"mensagem": "Agendamento atualizado!"})

@app.route("/horarios/<int:index>", methods=["DELETE"])
def remover(index):
    if not (0 <= index < len(horarios)):
        return jsonify({"erro": "Agendamento não encontrado!"}), 404

    removido = horarios.pop(index)
    return jsonify({"mensagem": f'Agendamento de "{removido["nome"]}" removido!'})

@app.route("/horarios/<int:index>/confirmar", methods=["PATCH"])
def confirmar(index):
    if not (0 <= index < len(horarios)):
        return jsonify({"erro": "Agendamento não encontrado!"}), 404

    horarios[index]["confirmado"] = not horarios[index]["confirmado"]
    status = "confirmada" if horarios[index]["confirmado"] else "desmarcada"
    return jsonify({"mensagem": f'Presença de "{horarios[index]["nome"]}" {status}!'})

if __name__ == "__main__":
    app.run(debug=True)
