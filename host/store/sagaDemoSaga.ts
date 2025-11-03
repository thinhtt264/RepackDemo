import {takeEvery, put, delay} from 'redux-saga/effects';
import {triggerSagaDemo, sagaDemoCompleted} from './sagaDemoSlice';

function* handleSagaDemo() {
  yield delay(500);
  yield put(sagaDemoCompleted('side effect ok!'));
}

export function* sagaDemoSaga() {
  yield takeEvery(triggerSagaDemo.type, handleSagaDemo);
}
