import { createContext, useContext, useState, useEffect } from "react";

export const ROLE_USERS = [
  { role: "Product Owner", email: "po@arcms.dev",   password: "po@1234",   name: "Yaswanth",   avatar: "YA" },
  { role: "Scrum Master",  email: "sm@arcms.dev",   password: "sm@1234",   name: "Aditya Ram", avatar: "AR" },
  { role: "Developer",     email: "dev@arcms.dev",  password: "dev@1234",  name: "Rishi Puli", avatar: "RP" },
  { role: "Tester",        email: "test@arcms.dev", password: "test@1234", name: "Nivedith",   avatar: "NI" },
];

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("arcms_user")) || null; }
    catch { return null; }
  });

  useEffect(() => {
    if (user) localStorage.setItem("arcms_user", JSON.stringify(user));
    else localStorage.removeItem("arcms_user");
  }, [user]);

  const login = (email, password) => {
    const found = ROLE_USERS.find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password
    );
    if (!found) return "Invalid email or password.";
    setUser({ email: found.email, name: found.name, role: found.role, avatar: found.avatar });
    return null;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
