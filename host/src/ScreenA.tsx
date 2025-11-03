import React from 'react';
import {View, Text, Button, Image} from 'react-native';

const ScreenC = React.lazy(() => import('./shared/ScreenC'));

const ImageExample = require('./images/avatar.jpg');

export default function ScreenA({onBack}: {onBack: () => void}) {
  return (
    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
      <Image
        source={ImageExample}
        style={{width: 80, height: 120}}
        resizeMode="cover"
      />

      <Text style={{fontSize: 24}}>This is Screen A</Text>
      <Button title="Go Back" onPress={onBack} />
      <ScreenC /> 
    </View>
  );
}
