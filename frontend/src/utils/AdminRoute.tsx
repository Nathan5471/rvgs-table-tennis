import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function AdminRoute() {
  const { user } = useAuth();

  if (user === undefined) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" />;
  } else if (user.accountType !== "admin") {
    return <Navigate to="/" />;
  } else {
    return <Outlet />;
  }
}
