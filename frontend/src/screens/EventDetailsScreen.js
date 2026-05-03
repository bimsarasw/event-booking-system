import React, { useEffect, useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import API from '../api/axiosConfig';
import { AuthContext } from '../context/AuthContext';

const EventDetailsScreen = ({ route, navigation }) => {
  const { eventId } = route.params;
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const { user } = useContext(AuthContext);

  const fetchEvent = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await API.get(`/events/${eventId}`);
      setEvent(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load event');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  const handleBookEvent = async () => {
    setError(null);
    setSuccess(null);
    const parsedQuantity = parseInt(quantity, 10);
    if (!parsedQuantity || parsedQuantity < 1) {
      setError('Please enter a valid booking quantity.');
      return;
    }
    if (event && parsedQuantity > event.availableSeats) {
      setError('Not enough seats available.');
      return;
    }

    setBookingLoading(true);
    try {
      await API.post('/bookings', { eventId, quantity: parsedQuantity });
      setSuccess('Booking completed successfully.');
      navigation.navigate('MyBookings');
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Booking failed';
      setError(message);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleDeleteEvent = async () => {
    setError(null);
    setDeleteLoading(true);
    try {
      await API.delete(`/events/${eventId}`);
      navigation.navigate('Home');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete event');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error || 'Event not found.'}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.subtitle}>{event.location}</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Date:</Text>
        <Text style={styles.value}>{event.date || 'TBA'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Time:</Text>
        <Text style={styles.value}>{event.time || 'TBA'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Price:</Text>
        <Text style={styles.value}>${event.price?.toFixed(2) ?? '0.00'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Available Seats:</Text>
        <Text style={styles.value}>{event.availableSeats ?? 'N/A'}</Text>
      </View>
      <Text style={styles.sectionTitle}>Event Details</Text>
      <Text style={styles.description}>{event.description || 'No additional details available.'}</Text>
      <View style={styles.bookingBox}>
        <Text style={styles.bookingTitle}>Book this event</Text>
        <TextInput
          style={styles.input}
          value={quantity}
          keyboardType="numeric"
          onChangeText={setQuantity}
          placeholder="Quantity"
        />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {success ? <Text style={styles.successText}>{success}</Text> : null}
        <TouchableOpacity style={styles.button} disabled={bookingLoading} onPress={handleBookEvent}>
          {bookingLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Book Event</Text>}
        </TouchableOpacity>
      </View>
      {user?.role === 'admin' && (
        <View style={styles.adminControls}>
          <Text style={styles.adminTitle}>Admin Controls</Text>
          <View style={styles.adminButtonsRow}>
            <TouchableOpacity 
              style={[styles.button, styles.editButton]} 
              onPress={() => navigation.navigate('EditEvent', { eventId })}
            >
              <Text style={styles.buttonText}>Edit Event</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.button, styles.deleteButton]} 
              disabled={deleteLoading} 
              onPress={handleDeleteEvent}
            >
              {deleteLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Delete</Text>}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#4b5563',
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    color: '#475569',
    fontWeight: '600',
  },
  value: {
    color: '#111827',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 24,
    marginBottom: 12,
    color: '#111827',
  },
  description: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
  },
  bookingBox: {
    marginTop: 28,
    padding: 18,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  bookingTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
    color: '#111827',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: '#f8fafc',
  },
  button: {
    backgroundColor: '#2563eb',
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  errorText: {
    color: '#b91c1c',
    marginBottom: 12,
  },
  successText: {
    color: '#16a34a',
    marginBottom: 12,
  },
  adminControls: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#fee2e2',
    borderRadius: 16,
  },
  adminTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#991b1b',
    marginBottom: 12,
  },
  adminButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#0d9488',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#dc2626',
  },
});

export default EventDetailsScreen;
