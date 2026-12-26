import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../services/api";

export const analyzeCode = createAsyncThunk(
  "analyzer/analyzeCode",
  async (codeData, { rejectWithValue }) => {
    try {
      const response = await api.post("/analyzer", codeData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Code analysis failed.",
      );
    }
  },
);

const initialState = {
  results: null,
  status: "idle",
  error: null,
  code: "",
};

const analyzerSlice = createSlice({
  name: "analyzer",
  initialState,
  reducers: {
    setAnalyzerCode: (state, action) => {
      state.code = action.payload;
    },
    setAnalysisResults: (state, action) => {
      state.results = action.payload;
      state.status = "succeeded";
      state.error = null;
    },
    setAnalysisStatus: (state, action) => {
      state.status = action.payload;
    },
    setAnalysisError: (state, action) => {
      state.error = action.payload;
      state.status = "failed";
    },
    resetAnalysis: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(analyzeCode.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(analyzeCode.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.results = action.payload;
        state.error = null;
      })
      .addCase(analyzeCode.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const {
  setAnalyzerCode,
  setAnalysisResults,
  setAnalysisStatus,
  setAnalysisError,
  resetAnalysis,
} = analyzerSlice.actions;

export default analyzerSlice.reducer;
