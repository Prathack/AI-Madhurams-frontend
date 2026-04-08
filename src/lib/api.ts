/**
 * Public API base URL, including `/api`.
 *
 * Examples:
 * - http://127.0.0.1:8000/api
 * - https://your-backend.example.com/api
 */
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "");

/**
 * Backend origin, without `/api`. Used for static mounts like `/lectures` and `/notes`.
 */
export const BACKEND_ORIGIN = API_URL.replace(/\/api$/, "");

// Always use the configured absolute API URL (avoids relying on Next rewrites).
const getApiUrl = () => API_URL;

// Enhanced error handler with logging
const handleApiError = async (response: Response, context: string) => {
  const errorMsg = `[${context}] HTTP ${response.status}: ${response.statusText}`;
  let errorDetail = "";
  
  try {
    const errorBody = await response.clone().json();
    errorDetail = errorBody.detail || JSON.stringify(errorBody);
  } catch {
    try {
      errorDetail = await response.clone().text();
    } catch {
      errorDetail = "No error detail available";
    }
  }
  
  const fullError = `${errorMsg} - ${errorDetail}`;
  console.error("❌ " + fullError);
  console.warn(`Tip: Ensure backend is running: python main.py`);
  console.warn(`API URL being used: ${getApiUrl()}`);
  
  throw new Error(fullError);
};

export async function generateTest(cls: string, subject: string, chapter?: string, topics?: string[]) {
    const res = await fetch(`${getApiUrl()}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cls, subject, chapter, topics }),
    });
    if (!res.ok) await handleApiError(res, "generateTest");
    return res.json();
}

export async function submitTest(data: any) {
    const res = await fetch(`${getApiUrl()}/submit-test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    if (!res.ok) await handleApiError(res, "submitTest");
    return res.json();
}

export async function solveTextDoubt(question: string, conversationHistory: any[] = []) {
    const res = await fetch(`${getApiUrl()}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, conversation_history: conversationHistory }),
    });
    if (!res.ok) await handleApiError(res, "solveTextDoubt");
    return res.json();
}

export async function getChatHistory() {
    const res = await fetch(`${getApiUrl()}/chat-history`);
    if (!res.ok) await handleApiError(res, "getChatHistory");
    return res.json();
}

export async function solvePhotoDoubt(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch(`${getApiUrl()}/analyze-image`, {
        method: "POST",
        body: formData,
    });
    if (!res.ok) await handleApiError(res, "solvePhotoDoubt");
    return res.json();
}

export async function getHistory() {
    try {
        const res = await fetch(`${getApiUrl()}/history?t=${Date.now()}`);
        if (!res.ok) await handleApiError(res, "getHistory");
        const data = await res.json();
        console.log(`✓ History loaded: ${Array.isArray(data) ? data.length : 0} entries`);
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("✗ Failed to fetch history:", error);
        return [];
    }
}

export const loginUser = async () => {
    const res = await fetch(`${getApiUrl()}/auth/login`, { method: "POST" });
    if (!res.ok) await handleApiError(res, "loginUser");
    return res.json();
};

export const logoutUser = async () => {
    const res = await fetch(`${getApiUrl()}/auth/logout`, { method: "POST" });
    if (!res.ok) await handleApiError(res, "logoutUser");
    return res.json();
};

export const getSessions = async () => {
    const res = await fetch(`${getApiUrl()}/sessions`);
    if (!res.ok) await handleApiError(res, "getSessions");
    return res.json();
};

export async function getAiFriendAdvice() {
    const res = await fetch(`${getApiUrl()}/ai-friend`);
    if (!res.ok) await handleApiError(res, "getAiFriendAdvice");
    return res.json();
}

export async function getLectures() {
    try {
        const res = await fetch(`${getApiUrl()}/lectures`);
        if (!res.ok) await handleApiError(res, "getLectures");
        const data = await res.json();
        console.log("✓ Lectures loaded:", Object.keys(data));
        return data;
    } catch (error) {
        console.error("✗ Failed to fetch lectures:", error);
        return { Physics: { lectures: [], notes: [] }, Chemistry: { lectures: [], notes: [] }, Maths: { lectures: [], notes: [] }, Biology: { lectures: [], notes: [] } };
    }
}

// Health check to verify backend connection
export async function checkBackendHealth() {
    try {
        const res = await fetch(`${getApiUrl()}/health`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) {
            throw new Error(`Health check failed: ${res.statusText}`);
        }
        const healthData = await res.json();
        console.log("✓ Backend Health:", healthData);
        return healthData;
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        console.error("❌ Backend health check failed:", errorMessage);
        console.warn(`Make sure backend is running: python main.py on port 8000`);
        throw new Error(`Backend connectivity issue: ${errorMessage}`);
    }
}

// Initialize and verify connection on app startup
export async function initializeAppConnection() {
    console.log("Initializing app connection...");
    console.log(`API URL: ${getApiUrl()}`);
    try {
        const health = await checkBackendHealth();
        console.log("✓ Backend connection successful:", health);
        return true;
    } catch (error) {
        console.error("✗ Backend connection failed");
        console.error(error);
        return false;
    }
}
