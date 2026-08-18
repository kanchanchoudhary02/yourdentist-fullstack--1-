// Backend API base URL.
// Local dev: set VITE_API_URL in .env (e.g. http://localhost:5000/api)
// Production: falls back to the deployed backend if VITE_API_URL isn't set
const API_URL =
  import.meta.env.VITE_API_URL || "https://yourdeintistcomplete.onrender.com/api";

export async function bookAppointment(data) {
  const response = await fetch(`${API_URL}/appointments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Backend error responses look like: { success: false, error: "..." }
    throw new Error(result.error || result.message || "Failed to book appointment");
  }

  return result;
}