import { Navigate } from "react-router-dom";

function Protected({ children }) {
  const token = localStorage.getItem("admin_token");
  const user = JSON.parse(localStorage.getItem("admin_user"));

  // Not logged in
  if (!token) {
    return <Navigate to="/admin" replace />;
  }

  // Not an admin
  if (!user || user.role_id !== 1) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

export default Protected;
