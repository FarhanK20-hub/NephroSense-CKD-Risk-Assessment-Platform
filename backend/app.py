from flask import Flask, request, jsonify
from flask_cors import CORS
from utils.predictor import predict_single, predict_bulk, THRESHOLD

app = Flask(__name__)
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5173", "http://localhost:3000"]
    }
})

@app.errorhandler(Exception)
def handle_error(e):
    return jsonify({
        "error": str(e),
        "status": "failed"
    }), 500

@app.route('/api/predict', methods=['POST'])
def predict():
    data = request.json
    if not data:
        return jsonify({"error": "No input data provided"}), 400
        
    result = predict_single(data)
    return jsonify(result)

@app.route('/api/predict-bulk', methods=['POST'])
def predict_bulk_route():
    data = request.json
    if not data or not isinstance(data, list):
        return jsonify({"error": "Expected a JSON array of patient records"}), 400
        
    results = predict_bulk(data)
    return jsonify(results)

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        "status": "ok", 
        "model": "XGBoost", 
        "threshold": THRESHOLD
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
