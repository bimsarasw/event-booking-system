import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const EventCard = ({ event, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.price}>${event.price?.toFixed(2) ?? '0.00'}</Text>
      </View>
      <Text style={styles.subtitle}>{event.location}</Text>
      <View style={styles.row}>
        <Text style={styles.detail}>Date: {event.date || 'N/A'}</Text>
        <Text style={styles.detail}>Time: {event.time || 'N/A'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.detail}>Seats: {event.availableSeats ?? 'N/A'}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
    marginRight: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: '600',
    color: '#059669',
  },
  subtitle: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detail: {
    fontSize: 13,
    color: '#374151',
  },
});

export default EventCard;
