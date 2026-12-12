import { useEffect, useState } from "react";
import { getCurrentUser } from "../api/authApi";
import { AuthContext } from "./AuthContext";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState(false);
  const [request, setRequest] = useState(0);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then(({ data }) => {
        if (active) setUser(data.user ?? data.data ?? null);
      })
      .catch((error) => {
        if (!active) return;
        if ([401, 404].includes(error.response?.status)) {
          sessionStorage.removeItem("notifier_token");
          setUser(null);
        } else {
          setSessionError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [request]);

  function retrySession() {
    setLoading(true);
    setSessionError(false);
    setRequest((number) => number + 1);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, sessionError, retrySession }}>
      {children}
    </AuthContext.Provider>
  );
}
