import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCurrentUser } from "../features/auth/authSlice";

const AuthInitializer = ({ children }) => {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const status = useSelector((state) => state.auth.status);

  useEffect(() => {
    if (token && status === "idle") {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, token, status]);

  return children;
};

export default AuthInitializer;
