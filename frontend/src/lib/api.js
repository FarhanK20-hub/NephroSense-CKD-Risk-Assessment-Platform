import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

const NUMERICAL_FIELDS = [
  'age','blood_pressure','blood_glucose_random',
  'blood_urea','serum_creatinine','sodium','potassium',
  'hemoglobin','packed_cell_volume','wbc_count','rbc_count'
];

export const predictRisk = async (data) => {
  const payload = { ...data };
  
  NUMERICAL_FIELDS.forEach(field => {
    if (payload[field]) {
      payload[field] = parseFloat(payload[field]);
    }
  });

  if (payload.specific_gravity) {
    payload.specific_gravity = parseFloat(payload.specific_gravity);
  }
  
  if (payload.albumin !== undefined && payload.albumin !== "") {
    payload.albumin = parseInt(payload.albumin, 10);
  }
  
  if (payload.sugar !== undefined && payload.sugar !== "") {
    payload.sugar = parseInt(payload.sugar, 10);
  }

  const response = await apiClient.post('/api/predict', payload);
  return response.data;
};

export const predictBulk = async (data) => {
  const response = await apiClient.post('/api/predict-bulk', data);
  return response.data;
};
