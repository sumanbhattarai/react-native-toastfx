import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export const useScreenReader = (): boolean => {
  const [isOn, setIsOn] = useState(false);

  useEffect(() => {
    // react-native-web always reports that a screen reader is on
    if (Platform.OS === 'web') return;
    let isCurrent = true;
    AccessibilityInfo.isScreenReaderEnabled().then((isEnabled) => {
      if (isCurrent && isEnabled) setIsOn(true);
    });
    const subscription = AccessibilityInfo.addEventListener(
      'screenReaderChanged',
      (isEnabled) => {
        // newer than the answer to the call above
        isCurrent = false;
        setIsOn(isEnabled);
      }
    );
    return () => {
      isCurrent = false;
      subscription.remove();
    };
  }, []);

  return isOn;
};
