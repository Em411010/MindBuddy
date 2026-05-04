import apiClient from "./client";

export const authApi = {
  register: (data: { name: string; email: string; password: string; buddyTone?: string }) =>
    apiClient.post("/api/auth/register", data),

  login: (data: { email: string; password: string }) =>
    apiClient.post("/api/auth/login", data),
};

export const chatApi = {
  sendMessage: (content: string, mode?: string) =>
    apiClient.post("/api/chat/message", { content, mode }),

  sendVoice: (formData: FormData) =>
    apiClient.post("/api/chat/voice", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  getHistory: (page = 1, limit = 50) =>
    apiClient.get(`/api/chat/history?page=${page}&limit=${limit}`),
};

export const moodApi = {
  checkin: (data: { mood: string; note?: string; trigger?: string }) =>
    apiClient.post("/api/mood/checkin", data),

  getWeekly: () => apiClient.get("/api/mood/weekly"),
};

export const journalApi = {
  save: (data: {
    originalText: string;
    title?: string;
    summary?: string;
    mood?: string;
    emotion?: string;
    trigger?: string;
    suggestion?: string;
    buddyState?: string;
  }) => apiClient.post("/api/journal/save", data),

  getAll: (page = 1) => apiClient.get(`/api/journal?page=${page}`),

  delete: (id: string) => apiClient.delete(`/api/journal/${id}`),
};

export const aiApi = {
  rantSummary: (text: string) => apiClient.post("/api/ai/rant-summary", { text }),
  tts: (text: string) => apiClient.post("/api/ai/tts", { text }),
};

export const crisisApi = {
  report: () => apiClient.post("/api/crisis/report"),
  getResources: () => apiClient.get("/api/crisis/resources"),
};

export const buddyApi = {
  getState: () => apiClient.get("/api/buddy/state"),
};
