import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import GroupsProvider from "@/providers/GroupsProvider";
import WebSocketProvider from "@/providers/WebSocketProvider";
import NotificationProvider from "@/providers/NotificationProvider";
import AuthPage from "@/pages/Auth";
import AppRoutes from "@/components/AppRoutes";

const AuthGate = () => {
  const { isAuthenticated, isLoading, initializeAuth } = useAuth();

  useEffect(() => {
    const initAuth = async () => {
      await initializeAuth();
    };
    initAuth();
  }, [initializeAuth]);

  if (isLoading) {
    return <div className="bg-black"></div>;
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="*" element={<AuthPage />} />
      </Routes>
    );
  }

  return (
    <WebSocketProvider>
      <GroupsProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </GroupsProvider>
    </WebSocketProvider>
  );
};

export default AuthGate;
