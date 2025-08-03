import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useError } from "../contexts/ErrorContext";
import HomePage from "../pages/Home";
import ProfilePage from "../pages/Profile";
import AuthPage from "../pages/Auth";
import GroupPage from "../pages/Group";
import ErrorPage from "../pages/Error";

const AppRoutes = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const { isServerError } = useError();
  const location = useLocation();

  if (isLoading) {
    return <div className="bg-black"></div>;
  }

  return (
    <Routes location={location}>
      <Route
        path="/"
        element={
          isAuthenticated ? <HomePage /> : <Navigate to="/auth" replace />
        }
      />
      <Route
        path="/profile/:username"
        element={
          isAuthenticated ? <ProfilePage /> : <Navigate to="/auth" replace />
        }
      />
      <Route
        path="/channel/:id"
        element={
          isAuthenticated ? <GroupPage /> : <Navigate to="/auth" replace />
        }
      />
      <Route
        path="/auth"
        element={isAuthenticated ? <Navigate to="/" replace /> : <AuthPage />}
      />
      <Route
        path="/500"
        element={
          isServerError ? (
            <ErrorPage status={500} message="Internal Server Error" />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="*"
        element={<ErrorPage status={404} message="Page Not Found" />}
      />
    </Routes>
  );
};

export default AppRoutes;
