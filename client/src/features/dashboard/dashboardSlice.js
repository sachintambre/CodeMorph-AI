import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchDashboardStats = createAsyncThunk(
  "dashboard/fetchDashboardStats",
  async (range = "all", { rejectWithValue }) => {
    try {
      const response = await api.get("/history/stats", {
        params: { range },
      });

      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load dashboard statistics.",
      );
    }
  },
);

const initialState = {
  stats: {
    range: "all",
    totalRecords: 0,
    analysisCount: 0,
    humanizationCount: 0,
    recentActivity: [],
    languageStats: [],
    dailyActivity: [],
  },
  selectedRange: "all",
  status: "idle",
  error: null,
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setSelectedRange: (state, action) => {
      state.selectedRange = action.payload;
    },
    resetDashboard: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.stats = action.payload;
        state.selectedRange = action.payload.range;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const { setSelectedRange, resetDashboard } = dashboardSlice.actions;

export default dashboardSlice.reducer;
