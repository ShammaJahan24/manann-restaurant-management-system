const ACTIVITY_KEY = "mannan-activity-log-v1";

export function logActivity({
  action,
  description,
  performedBy = "Admin",
  category = "General",
}) {
  if (typeof window === "undefined") return null;

  try {
    const existing = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "[]");
    const entry = {
      id: `ACT-${Date.now()}`,
      action,
      description,
      performedBy,
      category,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(
      ACTIVITY_KEY,
      JSON.stringify([entry, ...existing].slice(0, 500))
    );
    window.dispatchEvent(new Event("activity-log-updated"));
    return entry;
  } catch (error) {
    console.error("Could not save activity:", error);
    return null;
  }
}

export function getActivityLog() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "[]");
  } catch {
    return [];
  }
}
