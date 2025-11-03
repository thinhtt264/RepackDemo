/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, {Suspense, useState} from 'react';
import {Button, SafeAreaView, Text, View} from 'react-native';
import {Provider, useDispatch, useSelector} from 'react-redux';
import {store} from './store';
import {triggerSagaDemo} from './store/sagaDemoSlice';
import type {RootState} from './store';
import ScreenC from './src/shared/ScreenC';

const ScreenA = React.lazy(() => import('./src/ScreenA'));
const ScreenB = React.lazy(() => import('./src/ScreenB'));

function SagaDemoTest() {
  const dispatch = useDispatch();
  const effectResult = useSelector((state: RootState) => state.sagaDemo.effectResult);
  return (
    <View style={{margin: 16}}>
      <Button title="Trigger Saga Test" onPress={() => dispatch(triggerSagaDemo())} />
      <Text testID="saga-effect-result">Result: {effectResult}</Text>
    </View>
  );
}

function App(): React.JSX.Element {
  const [currentScreen, setCurrentScreen] = useState<'A' | 'B' | null>(null);

  return (
    <Provider store={store}>
      <SafeAreaView style={{flex: 1}}>
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
          {currentScreen === null && (
            <>
              <ScreenC />
              <SagaDemoTest />
              <Button
                title="Open Screen A"
                onPress={() => setCurrentScreen('A')}
              />
              <Button
                title="Open Screen B"
                onPress={() => setCurrentScreen('B')}
              />
            </>
          )}

          <Suspense fallback={<Text>Loading...</Text>}>
            {currentScreen === 'A' && (
              <ScreenA onBack={() => setCurrentScreen(null)} />
            )}
            {currentScreen === 'B' && (
              <ScreenB onBack={() => setCurrentScreen(null)} />
            )}
          </Suspense>
        </View>
      </SafeAreaView>
    </Provider>
  );
}

export default App;
