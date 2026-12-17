import { useState } from "react";
import * as authService from "../services/authService.js";
import { AuthContext } from "./authContext.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("starflix_user");
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        localStorage.removeItem("starflix_user");
      }
    }
    return null;
  });

  const login = async (credentials) => {
    const { data } = await authService.login(credentials);
    localStorage.setItem("starflix_token", data.token);
    localStorage.setItem("starflix_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (details) => {
    const { data } = await authService.register(details);
    await login({ email: details.email, password: details.password });
    return data;
  };

  const updateProfile = async (details) => {
    const { data } = await authService.updateProfile(details);
    localStorage.setItem("starflix_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("starflix_token");
    localStorage.removeItem("starflix_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}