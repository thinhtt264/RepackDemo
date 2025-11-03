/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {Script, ScriptManager} from '@callstack/repack/client';
import {localChunks, remoteChunkUrl, remoteChunkPort} from './app.json';
import {Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

ScriptManager.shared.setStorage({
  getItem: key => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
});

ScriptManager.shared.on('resolving', script => {
  console.log(`Resolving script: ${script.scriptId}`);
});

ScriptManager.shared.on('resolved', script => {
  console.log(`Resolved script: ${script.scriptId}`);
});

ScriptManager.shared.on('invalidated', script => {
  console.log(`Rejected script: ${script.scriptId}`);
});

ScriptManager.shared.on('loading', script => {
  console.log(`Loading script: ${script.scriptId}`);
});

ScriptManager.shared.on('loaded', script => {
  console.log(`Successfully loaded script: ${script.scriptId}`);
});

ScriptManager.shared.on('error', error => {
  console.error('Script loading failed:', error);
});

ScriptManager.shared.addResolver(async (scriptId, caller) => {
  if (__DEV__) {
    return {
      url: Script.getDevServerURL(scriptId),
      cache: false,
    };
  }

  // For production we want to load local chunks from from the file system.
  if (localChunks.includes(scriptId)) {
    return {
      url: Script.getFileSystemURL(scriptId),
    };
  }

  //android: `https://firebasestorage.googleapis.com/v0/b/musicapp-26e18.appspot.com/o/${scriptId}.chunk.bundle?alt=media&token=bf3fcc6d-1a30-4a25-a482-d8cd89aa577c`,

  const scriptUrl = Platform.select({
    ios: `http://localhost:${remoteChunkPort}/ios/remote/${scriptId}`,
    android: `${remoteChunkUrl}:${remoteChunkPort}/android/remote/${scriptId}`,
    default: '',
  });
  console.log('🔍 Fetching chunk:', scriptUrl);

  return {
    url: Script.getRemoteURL(scriptUrl),
    cache: false,
  };
});

AppRegistry.registerComponent(appName, () => App);
