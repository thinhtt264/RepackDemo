import React from 'react';
import Svg, {Path, Circle} from 'react-native-svg';

type Props = {
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
};

const IconCheck: React.FC<Props> = ({
  width = 32,
  height = 32,
  color = 'green',
  strokeWidth = 3.5,
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 32 32" fill="none">
      <Circle opacity="0.2" cx="16" cy="16" r="16" fill={color} />
      <Path
        d="M10 15.9994L14.0011 19.9989L22 12"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default IconCheck;
