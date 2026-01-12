import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import AdminDashboard from "./components/AdminDashboard";
import StudentDashboard from "./components/StudentDashboard";
import ProfessorDashboard from "./components/ProfessorDashboard";
import Login from "./components/Login";
import { authApi, apiStorage } from "./api";
import "./App.css";

function roleFromAuthorities(authorities) {
  const list = Array.isArray(authorities) ? authorities : [];
  const values = list
    .map((a) => (typeof a === "string" ? a : a?.authority))
    .filter(Boolean);

  if (values.includes("ROLE_ADMIN")) return "admin";
  if (values.includes("ROLE_PROFESSOR")) return "professor";
  if (values.includes("ROLE_STUDENT")) return "student";
  return null;
}

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  useEffect(() => {
    const onUnauthorized = () => {
      authApi.clearSession();
      setUser(null);
    };
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () =>
      window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        // If we have a token but no user (or stale), ask backend who we are.
        const token = apiStorage.getAccessToken();
        if (!token) {
          setIsBootstrapping(false);
          return;
        }

        const me = await authApi.me();
        if (!me?.authenticated) {
          authApi.clearSession();
          setUser(null);
          setIsBootstrapping(false);
          return;
        }

        const role = roleFromAuthorities(me?.authorities);
        setUser((prev) => ({
          ...(prev ?? {}),
          email: me?.email ?? prev?.email,
          role: role ?? prev?.role ?? "student",
          accessToken: token,
          user: me,
        }));
      } catch {
        authApi.clearSession();
        setUser(null);
      } finally {
        setIsBootstrapping(false);
      }
    };

    void bootstrap();
  }, []);

  const handleLogin = (userData) => {
    if (userData?.accessToken) authApi.persistAccessToken(userData.accessToken);
    setUser(userData);
  };

  const handleLogout = () => {
    authApi.clearSession();
    setUser(null);
  };

  if (isBootstrapping) {
    return (
      <div className='min-h-screen bg-white flex items-center justify-center'>
        <div className='text-sm text-gray-600'>Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route
          path='/login'
          element={
            !user ? (
              <Login onLogin={handleLogin} />
            ) : (
              <Navigate to={`/${user.role}`} />
            )
          }
        />

        <Route
          path='/admin/*'
          element={
            user?.role === "admin" ? (
              <AdminDashboard onLogout={handleLogout} />
            ) : (
              <Navigate to='/login' />
            )
          }
        />

        <Route
          path='/professor/*'
          element={
            user?.role === "professor" ? (
              <ProfessorDashboard
                onLogout={handleLogout}
                userEmail={user?.email}
              />
            ) : (
              <Navigate to='/login' />
            )
          }
        />

        <Route
          path='/student/*'
          element={
            user?.role === "student" ? (
              <StudentDashboard
                onLogout={handleLogout}
                userEmail={user?.email}
              />
            ) : (
              <Navigate to='/login' />
            )
          }
        />

        <Route path='/' element={<Navigate to='/login' />} />
      </Routes>
    </Router>
  );
}

export default App;
