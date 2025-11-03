import {createSlice} from '@reduxjs/toolkit';

const sagaDemoSlice = createSlice({
  name: 'sagaDemo',
  initialState: {triggered: false, effectResult: ''},
  reducers: {
    triggerSagaDemo: state => state,
    sagaDemoCompleted: (state, action) => {
      state.triggered = true;
      state.effectResult = action.payload;
    },
  },
});

export const {triggerSagaDemo, sagaDemoCompleted} = sagaDemoSlice.actions;
export default sagaDemoSlice.reducer;
