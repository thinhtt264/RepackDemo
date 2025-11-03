import {Text, View} from 'react-native';
import React from 'react';
import {Icon} from '../svg';

const ScreenC = () => {
  return (
    <View>
      <Text>this is Screen C</Text>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <Icon.IconAccount />
        <Icon.IconCheck />
      </View>
    </View>
  );
};

export default ScreenC;
