import React, {Suspense} from 'react';
import {View, Text, Button} from 'react-native';

const ScreenD = React.lazy(() => import('./shared/ScreenD'));

export default function ScreenB({onBack}: {onBack: () => void}) {
  return (
    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
      <Text style={{fontSize: 24}}>This is Screen B</Text>
      <Button title="Go Back" onPress={onBack} />

      <Suspense
        fallback={
          <Text style={{color: 'blue', fontSize: 24}}>
            Loading Screen D....
          </Text>
        }>
        <ScreenD />
      </Suspense>
    </View>
  );
}
