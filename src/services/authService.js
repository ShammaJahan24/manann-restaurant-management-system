
const USERS_KEY = "mannan-users-v1";
const AUTH_KEY = "mannan-auth-v1";

export const ROLES = {
  ADMIN: "Administrator",
  MANAGER: "Manager",
  CASHIER: "Cashier",
  WAITER: "Waiter",
  KITCHEN: "Kitchen Staff",
};

const SIGNUP_ROLES = [
  ROLES.MANAGER,
  ROLES.CASHIER,
  ROLES.WAITER,
  ROLES.KITCHEN,
];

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
    (user) => user.email.toLowerCase() === ADMIN_USER.email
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

    const user = users.find(
      (user) => user.id === session.id && user.active
    );

    if (!user) return null;

    const { password, ...safeUser } = user;
    return safeUser;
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

export function signupUser(details) {
  if (typeof window === "undefined") {
    throw new Error("Registration is unavailable.");
  }

  initializeAuth();

  const { name, email, password, role } = details;

  if (!name?.trim() || !email?.trim() || !password || !role) {
    throw new Error("Please complete all fields.");
  }

  if (!SIGNUP_ROLES.includes(role)) {
    throw new Error("Please select a valid staff role.");
  }

  if (password.length < 8) {
    throw new Error("Password must contain at least 8 characters.");
  }

  const users = JSON.parse(
    localStorage.getItem(USERS_KEY) || "[]"
  );

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = users.find(
    (user) => user.email.toLowerCase() === normalizedEmail
  );

  if (existingUser) {
    throw new Error("An account with this email already exists.");
  }

  const newUser = {
    id: globalThis.crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    password,
    role,
    active: true,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);

  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  // Automatically sign in after registration
  localStorage.setItem(
    AUTH_KEY,
    JSON.stringify({ id: newUser.id })
  );

  const { password: _, ...safeUser } = newUser;

  return safeUser;
}

export function logoutUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(AUTH_KEY);
  }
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
