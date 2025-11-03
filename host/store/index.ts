import {configureStore} from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';
import sagaDemoReducer from './sagaDemoSlice';
import {sagaDemoSaga} from './sagaDemoSaga';

const sagaMiddleware = createSagaMiddleware();

export const store = configureStore({
  reducer: {
    sagaDemo: sagaDemoReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({thunk: false}).concat(sagaMiddleware),
});

sagaMiddleware.run(sagaDemoSaga);

export type RootState = ReturnType<typeof store.getState>;
