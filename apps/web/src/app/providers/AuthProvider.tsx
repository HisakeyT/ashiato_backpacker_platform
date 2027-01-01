import { type ReactNode, useEffect, useState } from "react";

import { getMe, login as loginApi } from "../../features/auth/repository";
import type { User } from "../../features/auth/types";
import { authenticationEvents } from "../../lib/apiFetch";
import { AuthContext } from "./AuthContext";

type Props = {
  children: ReactNode;
};

const restoreSession = async (savedToken: string | null): Promise<User | null> => {
  if (!savedToken) return null;
  try {
    return await getMe(savedToken);
  } catch {
    return null;
  }
};

const useSessionExpiry = (token: string | null, logout: () => void) => {
  useEffect(() => {
    const handleUnauthorized = (event: Event) => {
      if (
        (event as CustomEvent<string>).detail === token &&
        localStorage.getItem("token") === token
      )
        logout();
    };
    authenticationEvents.addEventListener("unauthorized", handleUnauthorized);
    return () => authenticationEvents.removeEventListener("unauthorized", handleUnauthorized);
  }, [token, logout]);
};

const useRestoredSession = () => {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const savedToken = localStorage.getItem("token");
    void restoreSession(savedToken).then((restoredUser) => {
      if (!active) return;
      if (localStorage.getItem("token") === savedToken) {
        setUser(restoredUser);
        if (!restoredUser) {
          localStorage.removeItem("token");
          setToken(null);
        }
      }
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return { token, setToken, user, setUser, isLoading };
};

export function AuthProvider({ children }: Props) {
  const { token, setToken, user, setUser, isLoading } = useRestoredSession();
  const isAuthenticated = user !== null;

  const login = async (email: string, password: string) => {
    const result = await loginApi({
      email,
      password,
    });

    localStorage.setItem("token", result.token);

    setToken(result.token);
    setUser(result.user);
  };

  const logout = () => {
    localStorage.removeItem("token");

    setToken(null);
    setUser(null);
  };

  useSessionExpiry(token, logout);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isLoading,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
