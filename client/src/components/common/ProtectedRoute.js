import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const ProtectedRoute = () => {
  const { user, token, status } = useSelector((state) => state.auth);

  if (token && (status === "idle" || status === "loading")) {
    return (
      <main>
        <p>Verifying your session...</p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
