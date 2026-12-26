import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Button, Modal, StyleSheet, View } from 'react-native';
import Toast, { toast } from 'react-native-toastfx';

const save = () =>
  new Promise<{ name: string }>((resolve) =>
    setTimeout(() => resolve({ name: 'Holiday.jpg' }), 1500)
  );

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [isBottom, setIsBottom] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const theme = isDark ? 'dark' : 'light';
  const position = isBottom ? 'bottom' : 'top';

  return (
    <View style={[styles.container, isDark && styles.dark]}>
      <Button title="Success" onPress={() => toast.success('Profile saved')} />
      <Button
        title="Error"
        onPress={() =>
          toast.error({
            title: 'Payment failed',
            message:
              'Your card was declined. Check the details or try a different card.',
          })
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
          <Toast theme={theme} position={position} />
        </View>
      </Modal>

      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Toast theme={theme} position={position} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#f8fafc',
  },
  dark: {
    backgroundColor: '#0b0b0d',
  },
});
