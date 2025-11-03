/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
import {render, fireEvent, waitFor} from '@testing-library/react-native';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});

test('saga side effect shows "side effect ok!" after button click', async () => {
  const {getByText, getByTestId} = render(<App />);
  const button = getByText('Trigger Saga Test');
  fireEvent.press(button);
  await waitFor(() => {
    expect(getByTestId('saga-effect-result').props.children.join('')).toContain('side effect ok!');
  });
});
