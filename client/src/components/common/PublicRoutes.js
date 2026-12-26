import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const PublicRoute = () => {
  const { user, token, status } = useSelector((state) => state.auth);

  if (token && (status === "idle" || status === "loading")) {
    return (
      <main>
        <p>Verifying your session...</p>
      </main>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
