import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import RNMapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { useTripStore } from '@/store/tripStore';

interface TripMapViewProps {
  style?: object;
}

export function TripMapView({ style }: TripMapViewProps) {
  const trip = useTripStore((state) => state.trip);
  const picker = useTripStore((state) => state.picker);

  // Default to Hyderabad, India
  const initialRegion = {
    latitude: 17.385,
    longitude: 78.4867,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  };

  if (!trip) {
    return (
      <View style={[styles.container, style]}>
        <RNMapView
          provider={PROVIDER_DEFAULT}
          style={styles.map}
          initialRegion={initialRegion}
        />
      </View>
    );
  }

  // Build markers from timeline
  const markers = trip.timeline
    .filter((item) => item.type === 'START' || item.type === 'STOP' || item.type === 'DESTINATION')
    .map((item) => {
      if (item.type === 'START' || item.type === 'DESTINATION') {
        return {
          id: item.id,
          coordinate: { latitude: item.place.lat, longitude: item.place.lng },
          title: item.place.name,
          pinColor: item.type === 'START' ? 'green' : 'red',
        };
      }
      if (item.type === 'STOP') {
        return {
          id: item.id,
          coordinate: { latitude: item.place.lat, longitude: item.place.lng },
          title: item.place.name,
          pinColor: 'blue',
        };
      }
      return null;
    })
    .filter(Boolean);

  // Ghost pins for candidates
  const ghostPins = picker.isOpen
    ? picker.candidates.map((candidate, index) => ({
        id: candidate.id,
        coordinate: { latitude: candidate.place.lat, longitude: candidate.place.lng },
        title: `${String.fromCharCode(65 + index)}. ${candidate.place.name}`,
        pinColor: picker.previewingId === candidate.id ? 'orange' : 'gray',
        opacity: 0.7,
      }))
    : [];

  return (
    <View style={[styles.container, style]}>
      <RNMapView
        provider={PROVIDER_DEFAULT}
        style={styles.map}
        initialRegion={
          trip.origin
            ? {
                latitude: trip.origin.lat,
                longitude: trip.origin.lng,
                latitudeDelta: 2,
                longitudeDelta: 2,
              }
            : initialRegion
        }
      >
        {/* Committed markers */}
        {markers.map((marker) => (
          <Marker
            key={marker!.id}
            coordinate={marker!.coordinate}
            title={marker!.title}
            pinColor={marker!.pinColor}
          />
        ))}

        {/* Ghost pins for candidates */}
        {ghostPins.map((pin) => (
          <Marker
            key={pin.id}
            coordinate={pin.coordinate}
            title={pin.title}
            pinColor={pin.pinColor}
            opacity={pin.opacity}
          />
        ))}

        {/* Route polyline - placeholder */}
        {trip.origin && trip.destination && (
          <Polyline
            coordinates={[
              { latitude: trip.origin.lat, longitude: trip.origin.lng },
              { latitude: trip.destination.lat, longitude: trip.destination.lng },
            ]}
            strokeColor="#007AFF"
            strokeWidth={3}
          />
        )}
      </RNMapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
});
