import { configureStore } from "@reduxjs/toolkit";
import analyzerReducer from "../features/analyzer/analyzerSlice";
import humanizerReducer from "../features/humanizer/humanizerSlice";
import authReducer from "../features/auth/authSlice";
import dashboardReducer from "../features/dashboard/dashboardSlice";

const store = configureStore({
  reducer: {
    analyzer: analyzerReducer,
    humanizer: humanizerReducer,
    auth: authReducer,
    dashboard: dashboardReducer,
  },
  devTools: process.env.NODE_ENV !== "production",
});

export default store;
