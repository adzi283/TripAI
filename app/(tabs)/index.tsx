import React from 'react';
import { StyleSheet, View } from 'react-native';
import { TripMapView } from '@/components/canvas/MapView';
import { Timeline } from '@/components/canvas/Timeline';
import { Composer } from '@/components/canvas/Composer';
import { PlacePickerSheet } from '@/components/pickers/PlacePickerSheet';
import { useTripStore } from '@/store/tripStore';

export default function TripCanvasScreen() {
  const trip = useTripStore((state) => state.trip);

  const handleSend = (message: string) => {
    // TODO: Send to AI backend for parsing
    console.log('User message:', message);
  };

  return (
    <View style={styles.container}>
      {/* Map takes top portion */}
      <View style={styles.mapContainer}>
        <TripMapView />
      </View>

      {/* Timeline in middle */}
      <View style={styles.timelineContainer}>
        <Timeline />
      </View>

      {/* Composer at bottom */}
      <Composer onSend={handleSend} />

      {/* Place picker modal */}
      <PlacePickerSheet />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  mapContainer: {
    flex: 2,
  },
  timelineContainer: {
    flex: 1,
    minHeight: 150,
  },
});
