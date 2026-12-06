
const USERS_KEY = "mannan-users-v1";
const AUTH_KEY = "mannan-auth-v1";

export const ROLES = {
  ADMIN: "Administrator",
  MANAGER: "Manager",
  CASHIER: "Cashier",
  WAITER: "Waiter",
  KITCHEN: "Kitchen Staff",
};

const ADMIN_USER = {
  id: "mannan-admin-owner",
  name: "Restaurant Administrator",
  email: "admin@mannan.com",
  password: "Admin@1234",
  role: ROLES.ADMIN,
  active: true,
};

export function initializeAuth() {
  if (typeof window === "undefined") return;

  const users = JSON.parse(
    localStorage.getItem(USERS_KEY) || "[]"
  );

  const adminExists = users.some(
    (user) => user.email === ADMIN_USER.email
  );

  if (!adminExists) {
    users.push(ADMIN_USER);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
}

export function getCurrentUser() {
  if (typeof window === "undefined") return null;

  try {
    const session = JSON.parse(
      localStorage.getItem(AUTH_KEY) || "null"
    );

    if (!session) return null;

    const users = JSON.parse(
      localStorage.getItem(USERS_KEY) || "[]"
    );

    return (
      users.find(
        (user) => user.id === session.id && user.active
      ) || null
    );
  } catch {
    return null;
  }
}

export function loginUser(email, password) {
  initializeAuth();

  const users = JSON.parse(
    localStorage.getItem(USERS_KEY) || "[]"
  );

  const user = users.find(
    (item) =>
      item.email.toLowerCase() === email.trim().toLowerCase() &&
      item.password === password
  );

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  if (!user.active) {
    throw new Error("Your account is inactive.");
  }

  const { password: _, ...safeUser } = user;

  localStorage.setItem(
    AUTH_KEY,
    JSON.stringify({ id: user.id })
  );

  return safeUser;
}

export function logoutUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(AUTH_KEY);
  }
}

export function signupUser(details) {
  throw new Error("Signup is not available yet.");
}

export function getHomeRoute(role) {
  switch (role) {
    case ROLES.ADMIN:
    case ROLES.MANAGER:
      return "/dashboard";

    case ROLES.CASHIER:
      return "/dashboard/pos";

    case ROLES.WAITER:
      return "/dashboard/table";

    case ROLES.KITCHEN:
      return "/dashboard/kitchen";

    default:
      return "/login";
  }
}
