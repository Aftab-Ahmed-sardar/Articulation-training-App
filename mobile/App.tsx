import React from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store';
import { RootNavigator } from './src/app/navigation/RootNavigator';
import { colors } from './src/core/theme';

/**
 * Application entry — providers only; screens live under src/features.
 */
function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
        <RootNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
