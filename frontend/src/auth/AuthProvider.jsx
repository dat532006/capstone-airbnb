import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { api, onSessionExpired } from "../api/client.js";
import { clearSession, getSession, saveSession, SESSION_KEY } from "../api/session.js";
import { AuthContext } from "./auth-context.js";

const GUEST = { status: "guest", user: null, notice: null };
const LOADING = { ...GUEST, status: "loading" };
const EXPIRED_NOTICE = "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.";

const readInitialState = () => (getSession() ? LOADING : GUEST);

// status: loading (đang kiểm tra phiên cũ), guest, user, error (không gọi được server)
export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [state, setState] = useState(readInitialState);

  const setUser = useCallback((user) => setState({ status: "user", user, notice: null }), []);

  useEffect(() => {
    onSessionExpired(() => {
      const { pathname, search } = window.location;
      clearSession();
      setState({ ...GUEST, notice: EXPIRED_NOTICE });
      navigate("/dang-nhap", { state: { from: { pathname, search }, notice: EXPIRED_NOTICE } });
    });
  }, [navigate]);

  // Đăng nhập hoặc đăng xuất ở tab khác thì tab này cũng đổi theo.
  useEffect(() => {
    const syncTabs = ({ key }) => {
      if (key === SESSION_KEY || key === null) setState(readInitialState());
    };
    window.addEventListener("storage", syncTabs);
    return () => window.removeEventListener("storage", syncTabs);
  }, []);

  useEffect(() => {
    if (state.status !== "loading") return undefined;
    const controller = new AbortController();
    api
      .get(`/users/${getSession()?.userId}`, { signal: controller.signal })
      .then(setUser)
      .catch((err) => {
        // 401 đã được xử lý ở onSessionExpired.
        if (controller.signal.aborted || err.status === 401) return;
        const isServerDown = err.status === 0 || err.status >= 500;
        if (!isServerDown) clearSession();
        setState(isServerDown ? { status: "error", user: null, notice: err.message } : GUEST);
      });
    return () => controller.abort();
  }, [state.status, setUser]);

  const value = useMemo(
    () => ({
      ...state,
      setUser,
      signin: async (email, password) => {
        const { user, token } = await api.post("/auth/signin", { email, password });
        saveSession(token, user.id);
        setUser(user);
      },
      signout: () => {
        // Rời trang cùng lúc với xoá phiên, nếu không RequireAuth sẽ chuyển về /dang-nhap.
        navigate("/");
        clearSession();
        setState(GUEST);
      },
      retry: () => setState(readInitialState()),
    }),
    [state, setUser, navigate],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
