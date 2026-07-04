const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const predictIrrigation = async (payload) => {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Prediction request failed");
  }
  return response.json();
};

export const getWeather = async (location) => {
  const response = await fetch(`${API_BASE_URL}/weather?location=${encodeURIComponent(location)}`);
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Weather request failed");
  }
  return response.json();
};

export const getWeatherByCoords = async (lat, lon) => {
  const response = await fetch(`${API_BASE_URL}/weather?lat=${lat}&lon=${lon}`);
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Weather coordinate request failed");
  }
  return response.json();
};

export const getHistory = async () => {
  const response = await fetch(`${API_BASE_URL}/history`);
  if (!response.ok) {
    throw new Error("Failed to fetch scheduling history");
  }
  return response.json();
};

export const getAnalytics = async () => {
  const response = await fetch(`${API_BASE_URL}/analytics`);
  if (!response.ok) {
    throw new Error("Failed to fetch water analytics summary");
  }
  return response.json();
};

export const clearHistoryLog = async () => {
  const response = await fetch(`${API_BASE_URL}/history`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to reset history log");
  }
  return response.json();
};

export const askAgentChat = async (query, context) => {
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, context }),
  });
  if (!response.ok) {
    throw new Error("Failed to get response from AI agent");
  }
  return response.json();
};
