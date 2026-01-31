import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useTripStore } from '@/store/tripStore';

interface ChipProps {
  label: string;
  onPress: () => void;
}

function Chip({ label, onPress }: ChipProps) {
  return (
    <Pressable style={styles.chip} onPress={onPress}>
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );
}

interface ComposerProps {
  onSend?: (message: string) => void;
}

export function Composer({ onSend }: ComposerProps) {
  const [message, setMessage] = useState('');
  const trip = useTripStore((state) => state.trip);
  const canvasState = useTripStore((state) => state.canvasState);
  const addMessage = useTripStore((state) => state.addMessage);
  const createTrip = useTripStore((state) => state.createTrip);

  const handleSend = () => {
    if (!message.trim()) return;

    // Initialize trip if needed
    if (!trip) {
      createTrip();
    }

    addMessage('user', message.trim());
    onSend?.(message.trim());
    setMessage('');
  };

  // Quick chips based on state
  const getQuickChips = () => {
    if (!trip) {
      return [
        { label: 'Plan a roadtrip', value: 'Plan a roadtrip' },
        { label: 'Explore near me', value: 'Explore places near me' },
      ];
    }

    if (!trip.origin || !trip.destination) {
      return [
        { label: 'Use current location', value: 'Use my current location as start' },
        { label: 'Hyderabad to Mumbai', value: 'Plan a trip from Hyderabad to Mumbai' },
      ];
    }

    if (!trip.startTime) {
      return [
        { label: 'Leave now', value: 'Leave now' },
        { label: 'Tonight', value: 'Leave tonight at 10pm' },
        { label: 'Tomorrow', value: 'Leave tomorrow morning' },
      ];
    }

    return [
      { label: 'Add breakfast stop', value: 'Add a breakfast stop 2 hours in' },
      { label: 'Add scenic viewpoint', value: 'Add a scenic viewpoint along the way' },
      { label: 'Max 20min detour', value: 'Keep detours under 20 minutes' },
    ];
  };

  const quickChips = getQuickChips();
  const placeholder = !trip
    ? "Where are you going? e.g., 'Hyd to Mumbai'"
    : !trip.origin || !trip.destination
    ? 'Set your origin and destination...'
    : 'Add stops, constraints, or ask questions...';

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      {/* Quick chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsContainer}
      >
        {quickChips.map((chip, index) => (
          <Chip
            key={index}
            label={chip.label}
            onPress={() => {
              setMessage(chip.value);
            }}
          />
        ))}
      </ScrollView>

      {/* Input area */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={message}
          onChangeText={setMessage}
          placeholder={placeholder}
          placeholderTextColor="#999"
          multiline
          maxLength={500}
          returnKeyType="send"
          onSubmitEditing={handleSend}
          blurOnSubmit={false}
        />
        <Pressable
          style={[
            styles.sendButton,
            !message.trim() && styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          disabled={!message.trim()}
        >
          <Text
            style={[
              styles.sendButtonText,
              !message.trim() && styles.sendButtonTextDisabled,
            ]}
          >
            Send
          </Text>
        </Pressable>
      </View>

      {/* State indicator for debugging */}
      {__DEV__ && (
        <Text style={styles.debugText}>State: {canvasState}</Text>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
  },
  chipsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  chip: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
  },
  chipText: {
    fontSize: 14,
    color: '#333',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
    color: '#000',
  },
  sendButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendButtonDisabled: {
    backgroundColor: '#e0e0e0',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  sendButtonTextDisabled: {
    color: '#999',
  },
  debugText: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
    paddingBottom: 4,
  },
});
