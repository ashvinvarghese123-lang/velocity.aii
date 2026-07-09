import axios from "axios";

export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export const api = axios.create({
  baseURL: `${API_BASE}/api`,
});

export function processedVideoUrl(processedFilename) {
  return `${API_BASE}/media/processed/${processedFilename}`;
}

export async function uploadVideo({ file, calibration, confidence, onProgress }) {
  const form = new FormData();
  form.append("file", file);
  form.append("p1_x", calibration.p1[0]);
  form.append("p1_y", calibration.p1[1]);
  form.append("p2_x", calibration.p2[0]);
  form.append("p2_y", calibration.p2[1]);
  form.append("known_distance_m", calibration.knownDistanceM);
  form.append("confidence", confidence);

  const res = await api.post("/upload-video", form, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (evt) => {
      if (onProgress) onProgress(Math.round((evt.loaded * 100) / evt.total));
    },
  });
  return res.data;
}

export const getJobStatus = (jobId) => api.get(`/jobs/${jobId}/status`).then((r) => r.data);
export const getResults = (jobId) => api.get(`/results/${jobId}`).then((r) => r.data);
export const getStatistics = (jobId) => api.get(`/statistics/${jobId}`).then((r) => r.data);
export const getHistory = () => api.get(`/history`).then((r) => r.data);
export const exportReportUrl = (jobId, format) => `${API_BASE}/api/export-report/${jobId}?format=${format}`;
