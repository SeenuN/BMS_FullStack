import API from "./api";

export const sendChatMessage = async (message, history = []) => {
  try {
    const response = await API.post("/chatbot/message", { message, history });
    return response.data; // { reply: "..." }
  } catch (error) {
    console.error("Chatbot API Error:", error);
    throw error.response?.data || { reply: "Chat service failed" };
  }
};

export const streamChatMessage = async (message, history = [], onChunk, onError, onDone) => {
  try {
    const baseURL = API.defaults.baseURL || "http://localhost:8080/api";
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");

    const headers = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${baseURL}/chatbot/stream`, {
      method: "POST",
      headers: headers,
      body: JSON.stringify({ message, history }),
    });

    if (!response.ok) {
      throw new Error(`Chat connection failed with status: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");

      // Hold onto the last incomplete chunk
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith("data:")) {
          const dataContent = trimmed.substring(5).trim();
          onChunk(dataContent);
        }
      }
    }

    // Final flush of remaining buffer
    if (buffer.trim().startsWith("data:")) {
      onChunk(buffer.trim().substring(5).trim());
    }

    onDone();
  } catch (error) {
    console.error("Chatbot Streaming Error:", error);
    onError(error);
  }
};