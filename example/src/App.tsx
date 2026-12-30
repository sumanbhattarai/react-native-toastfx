import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Button,
  Linking,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Toast, {
  toast,
  type CustomToastHelpers,
  type ToastTypes,
} from 'react-native-toastfx/navigation';

declare module 'react-native-toastfx' {
  interface CustomToastTypes {
    download: { file: string; progress: number };
  }
}

const types: ToastTypes = {
  download: ({ props }) => (
    <DownloadToast file={props.file} progress={props.progress} />
  ),
};

const save = () =>
  new Promise<{ name: string }>((resolve) =>
    setTimeout(() => resolve({ name: 'Holiday.jpg' }), 1500)
  );

const InviteToast = ({ onReply }: { onReply: () => void }) => (
  <View style={styles.invite}>
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>S</Text>
    </View>
    <View style={styles.inviteText}>
      <Text style={styles.inviteTitle}>Sam invited you</Text>
      <Text style={styles.inviteMessage}>Design review, 3:00 PM</Text>
    </View>
    <Pressable onPress={onReply} style={styles.reply}>
      <Text style={styles.replyText}>Join</Text>
    </Pressable>
  </View>
);

const renderInvite = ({ dismiss }: CustomToastHelpers) => (
  <InviteToast onReply={dismiss} />
);

const DownloadToast = ({
  file,
  progress,
}: {
  file: string;
  progress: number;
}) => (
  <View style={styles.download}>
    <Text style={styles.downloadText}>
      {file}: {progress}%
    </Text>
    <View style={styles.track}>
      <View style={[styles.bar, { width: `${progress}%` }]} />
    </View>
  </View>
);

const download = () => {
  let progress = 0;
  const update = () => {
    toast.show({
      id: 'download',
      type: 'download',
      props: { file: 'Report.pdf', progress },
    });
    progress += 10;
    if (progress <= 100) setTimeout(update, 200);
  };
  update();
};

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [isBottom, setIsBottom] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const theme = isDark ? 'dark' : 'light';
  const position = isBottom ? 'bottom' : 'top';

  return (
    <View style={[styles.container, isDark && styles.dark]}>
      <View style={styles.header}>
        <Text style={[styles.heading, isDark && styles.light]}>
          react-native-toastfx
        </Text>
        <Text style={[styles.tagline, isDark && styles.light]}>
          Toast notifications for React Native and Expo
        </Text>
        <Text
          accessibilityRole="link"
          style={styles.link}
          onPress={() =>
            Linking.openURL(
              'https://github.com/sumanbhattarai/react-native-toastfx'
            )
          }
        >
          Install and docs on GitHub
        </Text>
      </View>
      <Button title="Success" onPress={() => toast.success('Profile saved')} />
      <Button
        title="Error"
        onPress={() =>
          toast.error(
            'Your card was declined. Check the details or try a different card.',
            { title: 'Payment failed' }
          )
        }
      />
      <Button
        title="Undo"
        onPress={() =>
          toast.info({
            message: 'Conversation archived',
            action: {
              label: 'Undo',
              onPress: () => toast.success('Conversation restored'),
            },
          })
        }
      />
      <Button
        title="Promise"
        onPress={() =>
          toast.promise(save(), {
            loading: 'Uploading photo…',
            success: ({ name }) => `${name} uploaded`,
            error: 'Upload failed',
          })
        }
      />
      <Button
        title="Custom"
        onPress={() =>
          toast.custom(renderInvite, {
            style: styles.inviteCard,
            accessibilityLabel: 'Sam invited you to Design review',
          })
        }
      />
      <Button
        title="Slow timing"
        onPress={() =>
          toast.info({
            message: 'In and out with timing',
            animationConfig: {
              enter: { type: 'timing', duration: 600 },
              exit: { type: 'timing', duration: 600 },
            },
          })
        }
      />
      <Button title="Own type" onPress={download} />
      <Button
        title="Long, with a trailing view"
        onPress={() =>
          toast.info({
            title: 'New message from Sam',
            message:
              'Are we still on for tomorrow? I moved the review to 3 PM so that everyone can join, and booked the big room on the second floor. Let me know if that does not work for you.',
            messageNumberOfLines: 0,
            trailing: <Text style={styles.chevron}>›</Text>,
          })
        }
      />
      <Button
        title="Can't be swiped away"
        onPress={() =>
          toast.warning({
            message: 'Closes by itself in 4 seconds',
            dismissible: false,
            messageStyle: styles.strong,
          })
        }
      />
      <Button
        title="Plain at bottom"
        onPress={() => toast({ message: 'Link copied', position: 'bottom' })}
      />
      <Button
        title="Higher at bottom"
        onPress={() =>
          toast({ message: 'Added to cart', position: 'bottom', offset: 160 })
        }
      />
      <TextInput
        placeholder="Focus to open the keyboard"
        placeholderTextColor="#94a3b8"
        style={styles.input}
      />
      <Button title="Dismiss all" onPress={() => toast.dismiss()} />
      <Button title="Position" onPress={() => setIsBottom(!isBottom)} />
      <Button title="Theme" onPress={() => setIsDark(!isDark)} />
      <Button title="Open modal" onPress={() => setIsModalOpen(true)} />

      <Modal
        visible={isModalOpen}
        animationType="slide"
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View style={[styles.container, isDark && styles.dark]}>
          <Button
            title="Toast in modal"
            onPress={() => toast.warning('Shown above the modal')}
          />
          <Button title="Close" onPress={() => setIsModalOpen(false)} />
          {/* iOS uses the overlay below instead */}
          {Platform.OS === 'ios' ? null : (
            <Toast types={types} theme={theme} position={position} />
          )}
        </View>
      </Modal>

      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Toast types={types} theme={theme} position={position} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
  },
  tagline: {
    fontSize: 14,
    color: '#475569',
  },
  light: {
    color: '#f8fafc',
  },
  link: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#f8fafc',
  },
  input: {
    width: 240,
    padding: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    color: '#64748b',
  },
  inviteCard: {
    backgroundColor: '#4f46e5',
    borderWidth: 0,
  },
  invite: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#818cf8',
  },
  avatarText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  inviteText: {
    flex: 1,
  },
  inviteTitle: {
    color: '#ffffff',
    fontWeight: '600',
  },
  inviteMessage: {
    color: '#c7d2fe',
  },
  reply: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#ffffff',
  },
  download: {
    gap: 8,
    padding: 16,
  },
  downloadText: {
    color: '#64748b',
    fontWeight: '600',
  },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#cbd5e1',
  },
  bar: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#4f46e5',
  },
  chevron: {
    color: '#94a3b8',
    fontSize: 24,
  },
  strong: {
    fontWeight: '700',
  },
  replyText: {
    color: '#4f46e5',
    fontWeight: '600',
  },
  dark: {
    backgroundColor: '#0b0b0d',
  },
});
