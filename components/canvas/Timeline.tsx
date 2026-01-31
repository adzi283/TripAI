import React from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable } from 'react-native';
import { useTripStore, TimelineItem, TimelineSlot, TimelineStop } from '@/store/tripStore';

interface TimelineCardProps {
  item: TimelineItem;
  index: number;
}

function TimelineCard({ item, index }: TimelineCardProps) {
  const removeStop = useTripStore((state) => state.removeStop);
  const lockStop = useTripStore((state) => state.lockStop);
  const openPicker = useTripStore((state) => state.openPicker);

  if (item.type === 'START') {
    return (
      <View style={[styles.card, styles.startCard]}>
        <View style={styles.cardDot} />
        <View style={styles.cardContent}>
          <Text style={styles.cardLabel}>Start</Text>
          <Text style={styles.cardTitle}>{item.place.name}</Text>
        </View>
      </View>
    );
  }

  if (item.type === 'DESTINATION') {
    return (
      <View style={[styles.card, styles.destCard]}>
        <View style={[styles.cardDot, styles.destDot]} />
        <View style={styles.cardContent}>
          <Text style={styles.cardLabel}>Destination</Text>
          <Text style={styles.cardTitle}>{item.place.name}</Text>
        </View>
      </View>
    );
  }

  if (item.type === 'SLOT') {
    const slot = item as TimelineSlot;
    return (
      <Pressable
        style={[styles.card, styles.slotCard]}
        onPress={() => {
          if (slot.candidates.length > 0) {
            openPicker(slot.id, slot.candidates);
          }
        }}
      >
        <View style={[styles.cardDot, styles.slotDot]} />
        <View style={styles.cardContent}>
          <Text style={styles.cardLabel}>{slot.slot_type}</Text>
          <Text style={styles.slotText}>
            {slot.candidates.length > 0
              ? `${slot.candidates.length} options available`
              : 'Finding options...'}
          </Text>
          <Text style={styles.slotTime}>{slot.around} from start</Text>
        </View>
      </Pressable>
    );
  }

  if (item.type === 'STOP') {
    const stop = item as TimelineStop;
    return (
      <Pressable style={[styles.card, styles.stopCard]}>
        <View style={[styles.cardDot, styles.stopDot]} />
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{stop.place.name}</Text>
            {stop.locked && <Text style={styles.lockBadge}>Locked</Text>}
          </View>
          {stop.tags.length > 0 && (
            <View style={styles.badgesRow}>
              {stop.tags.slice(0, 3).map((tag, i) => (
                <View key={i} style={styles.badge}>
                  <Text style={styles.badgeText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
          <View style={styles.cardActions}>
            <Pressable
              style={styles.actionButton}
              onPress={() => lockStop(stop.id, !stop.locked)}
            >
              <Text style={styles.actionText}>
                {stop.locked ? 'Unlock' : 'Lock'}
              </Text>
            </Pressable>
            <Pressable
              style={styles.actionButton}
              onPress={() => removeStop(stop.id)}
            >
              <Text style={[styles.actionText, styles.removeText]}>Remove</Text>
            </Pressable>
          </View>
        </View>
      </Pressable>
    );
  }

  return null;
}

export function Timeline() {
  const trip = useTripStore((state) => state.trip);

  if (!trip || trip.timeline.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          Your trip timeline will appear here
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {trip.timeline.map((item, index) => (
        <TimelineCard key={item.id} item={item} index={index} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  startCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#34C759',
  },
  destCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#FF3B30',
  },
  slotCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#FF9500',
    borderStyle: 'dashed',
  },
  stopCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#007AFF',
  },
  cardDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#34C759',
    marginRight: 12,
    marginTop: 4,
  },
  destDot: {
    backgroundColor: '#FF3B30',
  },
  slotDot: {
    backgroundColor: '#FF9500',
  },
  stopDot: {
    backgroundColor: '#007AFF',
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 11,
    color: '#666',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  slotText: {
    fontSize: 14,
    color: '#333',
  },
  slotTime: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  lockBadge: {
    fontSize: 10,
    color: '#FF9500',
    fontWeight: '600',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 4,
  },
  badge: {
    backgroundColor: '#E8F4FD',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 11,
    color: '#007AFF',
  },
  cardActions: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 12,
  },
  actionButton: {
    paddingVertical: 4,
  },
  actionText: {
    fontSize: 13,
    color: '#007AFF',
  },
  removeText: {
    color: '#FF3B30',
  },
});
