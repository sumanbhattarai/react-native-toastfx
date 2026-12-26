import { ActivityIndicator, StyleSheet, View } from 'react-native';
import type { ToastIconType } from './types';

// Drawn with views: text glyphs render differently on every platform and font,
// and an SVG library would be another native dependency for users to install.
const GLYPHS: Record<
  Exclude<ToastIconType, 'loading'>,
  () => React.JSX.Element
> = {
  success: () => <View style={styles.check} />,
  error: () => (
    <>
      <View style={[styles.crossBar, styles.crossBarForward]} />
      <View style={[styles.crossBar, styles.crossBarBackward]} />
    </>
  ),
  warning: () => (
    <>
      <View style={styles.exclamationBar} />
      <View style={styles.exclamationDot} />
    </>
  ),
  info: () => (
    <View style={styles.flipped}>
      <View style={styles.exclamationBar} />
      <View style={styles.exclamationDot} />
    </View>
  ),
};

export const ToastIcon = ({
  type,
  color,
}: {
  type: ToastIconType;
  color: string;
}) => {
  if (type === 'loading') {
    return (
      <View style={styles.spinner}>
        <ActivityIndicator size="small" color={color} />
      </View>
    );
  }

  const Glyph = GLYPHS[type];
  return (
    <View style={[styles.circle, { backgroundColor: color }]}>
      <Glyph />
    </View>
  );
};

const styles = StyleSheet.create({
  circle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flipped: {
    transform: [{ rotate: '180deg' }],
  },
  check: {
    width: 6,
    height: 10,
    marginTop: -2,
    borderColor: '#ffffff',
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: '45deg' }],
  },
  crossBar: {
    position: 'absolute',
    width: 11,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
  crossBarForward: {
    transform: [{ rotate: '45deg' }],
  },
  crossBarBackward: {
    transform: [{ rotate: '-45deg' }],
  },
  exclamationBar: {
    width: 2,
    height: 7,
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
  exclamationDot: {
    width: 2,
    height: 2,
    marginTop: 2,
    borderRadius: 1,
    backgroundColor: '#ffffff',
  },
});
