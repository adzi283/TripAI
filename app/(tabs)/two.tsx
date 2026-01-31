import React from 'react';
import { StyleSheet, View, Text, FlatList, Pressable } from 'react-native';

interface Trip {
  id: string;
  name: string;
  origin: string;
  destination: string;
  date: string;
  status: 'draft' | 'planned' | 'completed';
}

// Placeholder data - will be replaced with actual stored trips
const SAMPLE_TRIPS: Trip[] = [];

function TripCard({ trip }: { trip: Trip }) {
  return (
    <Pressable style={styles.tripCard}>
      <View style={styles.tripHeader}>
        <Text style={styles.tripName}>{trip.name}</Text>
        <View
          style={[
            styles.statusBadge,
            trip.status === 'completed' && styles.statusCompleted,
            trip.status === 'planned' && styles.statusPlanned,
          ]}
        >
          <Text style={styles.statusText}>{trip.status}</Text>
        </View>
      </View>
      <Text style={styles.tripRoute}>
        {trip.origin} to {trip.destination}
      </Text>
      <Text style={styles.tripDate}>{trip.date}</Text>
    </Pressable>
  );
}

function EmptyState() {
  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No trips yet</Text>
      <Text style={styles.emptyText}>
        Start planning your next adventure from the Canvas tab
      </Text>
    </View>
  );
}

export default function TripsScreen() {
  return (
    <View style={styles.container}>
      {SAMPLE_TRIPS.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={SAMPLE_TRIPS}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TripCard trip={item} />}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  listContent: {
    padding: 16,
  },
  tripCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tripName: {
    fontSize: 18,
    fontWeight: '600',
  },
  statusBadge: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusCompleted: {
    backgroundColor: '#E8F9ED',
  },
  statusPlanned: {
    backgroundColor: '#E8F4FD',
  },
  statusText: {
    fontSize: 12,
    textTransform: 'capitalize',
    color: '#666',
  },
  tripRoute: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  tripDate: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
