import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Modal,
  ScrollView,
  Image,
} from 'react-native';
import { useTripStore } from '@/store/tripStore';
import type { Candidate } from '@/lib/operations';

interface OptionCardProps {
  candidate: Candidate;
  index: number;
  isSelected: boolean;
  isPreviewing: boolean;
  onPress: () => void;
}

function OptionCard({
  candidate,
  index,
  isSelected,
  isPreviewing,
  onPress,
}: OptionCardProps) {
  const letter = String.fromCharCode(65 + index); // A, B, C

  return (
    <Pressable
      style={[
        styles.optionCard,
        isPreviewing && styles.optionCardPreviewing,
        isSelected && styles.optionCardSelected,
      ]}
      onPress={onPress}
    >
      <View style={styles.optionHeader}>
        <View style={styles.letterBadge}>
          <Text style={styles.letterText}>{letter}</Text>
        </View>
        <View style={styles.optionInfo}>
          <Text style={styles.optionName}>{candidate.place.name}</Text>
          <View style={styles.optionMeta}>
            {candidate.rating && (
              <Text style={styles.ratingText}>
                {candidate.rating.toFixed(1)} ({candidate.rating_count})
              </Text>
            )}
            <Text style={styles.detourText}>
              +{candidate.impact.delta_minutes}min
            </Text>
          </View>
        </View>
        {candidate.thumbnail_url && (
          <Image
            source={{ uri: candidate.thumbnail_url }}
            style={styles.thumbnail}
          />
        )}
      </View>

      {candidate.badges && candidate.badges.length > 0 && (
        <View style={styles.badgesRow}>
          {candidate.badges.slice(0, 4).map((badge, i) => (
            <View key={i} style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ))}
        </View>
      )}

      {isPreviewing && (
        <Text style={styles.previewingText}>Previewing route...</Text>
      )}
    </Pressable>
  );
}

export function PlacePickerSheet() {
  const picker = useTripStore((state) => state.picker);
  const previewCandidate = useTripStore((state) => state.previewCandidate);
  const commitCandidate = useTripStore((state) => state.commitCandidate);
  const closePicker = useTripStore((state) => state.closePicker);

  if (!picker.isOpen || !picker.slotId) {
    return null;
  }

  const handleOptionPress = (candidateId: string) => {
    if (picker.previewingId === candidateId) {
      // Already previewing, commit it
      commitCandidate(picker.slotId!, candidateId);
    } else {
      // Preview this option
      previewCandidate(picker.slotId!, candidateId);
    }
  };

  const handleConfirm = () => {
    if (picker.previewingId && picker.slotId) {
      commitCandidate(picker.slotId, picker.previewingId);
    }
  };

  return (
    <Modal
      visible={picker.isOpen}
      animationType="slide"
      transparent
      onRequestClose={closePicker}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={closePicker} />
        <View style={styles.sheet}>
          {/* Handle bar */}
          <View style={styles.handleBar} />

          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Choose a stop</Text>
            <Pressable onPress={closePicker}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>

          {/* Options */}
          <ScrollView
            style={styles.optionsList}
            contentContainerStyle={styles.optionsContent}
          >
            {picker.candidates.map((candidate, index) => (
              <OptionCard
                key={candidate.id}
                candidate={candidate}
                index={index}
                isSelected={false}
                isPreviewing={picker.previewingId === candidate.id}
                onPress={() => handleOptionPress(candidate.id)}
              />
            ))}
          </ScrollView>

          {/* Confirm button */}
          {picker.previewingId && (
            <View style={styles.footer}>
              <Pressable style={styles.confirmButton} onPress={handleConfirm}>
                <Text style={styles.confirmText}>
                  Add{' '}
                  {
                    picker.candidates.find((c) => c.id === picker.previewingId)
                      ?.place.name
                  }
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
    paddingBottom: 34, // Safe area
  },
  handleBar: {
    width: 36,
    height: 4,
    backgroundColor: '#ccc',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  cancelText: {
    fontSize: 16,
    color: '#007AFF',
  },
  optionsList: {
    flex: 1,
  },
  optionsContent: {
    padding: 16,
    gap: 12,
  },
  optionCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardPreviewing: {
    borderColor: '#007AFF',
    backgroundColor: '#E8F4FD',
  },
  optionCardSelected: {
    borderColor: '#34C759',
    backgroundColor: '#E8F9ED',
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  letterBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  letterText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  optionInfo: {
    flex: 1,
  },
  optionName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  optionMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  ratingText: {
    fontSize: 13,
    color: '#666',
  },
  detourText: {
    fontSize: 13,
    color: '#FF9500',
    fontWeight: '500',
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginLeft: 8,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 4,
  },
  badge: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 11,
    color: '#333',
  },
  previewingText: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 8,
    fontStyle: 'italic',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  confirmButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
