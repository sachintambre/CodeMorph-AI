import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../services/api";

export const humanizeCode = createAsyncThunk(
  "humanizer/humanizeCode",
  async (codeData, { rejectWithValue }) => {
    try {
      const response = await api.post("/humanizer", codeData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Code humanization failed.",
      );
    }
  },
);

const initialState = {
  originalCode: "",
  humanizedCode: "",
  status: "idle",
  error: null,
  historyId: null,
};

const humanizerSlice = createSlice({
  name: "humanizer",
  initialState,
  reducers: {
    setOriginalCode: (state, action) => {
      state.originalCode = action.payload;
    },
    setHumanizedCode: (state, action) => {
      state.humanizedCode = action.payload;
      state.status = "succeeded";
      state.error = null;
    },
    setHumanizerStatus: (state, action) => {
      state.status = action.payload;
    },
    setHumanizerError: (state, action) => {
      state.error = action.payload;
      state.status = "failed";
    },
    resetHumanizer: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(humanizeCode.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(humanizeCode.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.humanizedCode =
          action.payload.humanizedCode || action.payload.code || "";
        state.historyId = action.payload.historyId || null;
        state.error = null;
      })
      .addCase(humanizeCode.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export const {
  setOriginalCode,
  setHumanizedCode,
  setHumanizerStatus,
  setHumanizerError,
  resetHumanizer,
} = humanizerSlice.actions;

export default humanizerSlice.reducer;
