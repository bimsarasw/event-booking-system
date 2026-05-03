import React, { useEffect, useState } from 'react';
import { Alert, View, Text, TextInput, TouchableOpacity, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import API from '../api/axiosConfig';

const BookingDetailsScreen = ({ route, navigation }) => {
  const { bookingId } = route.params;
  const [booking, setBooking] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchBooking = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await API.get(`/bookings/${bookingId}`);
      setBooking(response.data.data);
      setQuantity(response.data.data.quantity?.toString() || '1');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load booking');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooking();
  }, [bookingId]);

  const handleUpdate = async () => {
    setError(null);
    setSuccess(null);
    const parsedQuantity = parseInt(quantity, 10);
    if (!parsedQuantity || parsedQuantity < 1) {
      setError('Please enter a valid quantity.');
      return;
    }

    setSaving(true);
    try {
      const response = await API.put(`/bookings/${bookingId}`, { quantity: parsedQuantity });
      setBooking(response.data.data);
      setSuccess('Booking updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update booking');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Yes', onPress: confirmCancel },
      ],
      { cancelable: true }
    );
  };

  const confirmCancel = async () => {
    setError(null);
    setSuccess(null);
    setCanceling(true);
    try {
      await API.delete(`/bookings/${bookingId}`);
      navigation.navigate('MyBookings');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to cancel booking');
    } finally {
      setCanceling(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error || 'Booking not found.'}</Text>
      </View>
    );
  }

  const event = booking.event || {};
  const bookingDate = booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'N/A';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{event.title || 'Booking Details'}</Text>
      <Text style={styles.subtitle}>{event.location || 'No location provided'}</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Status:</Text>
        <Text style={[styles.value, styles.status]}>{booking.status || 'Pending'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Booked On:</Text>
        <Text style={styles.value}>{bookingDate}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Event Date:</Text>
        <Text style={styles.value}>{event.date || 'N/A'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Event Time:</Text>
        <Text style={styles.value}>{event.time || 'N/A'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Price per Ticket:</Text>
        <Text style={styles.value}>${event.price?.toFixed(2) ?? '0.00'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Total Price:</Text>
        <Text style={styles.value}>${booking.totalPrice?.toFixed(2) ?? '0.00'}</Text>
      </View>
      <View style={styles.rowInline}>
        <Text style={styles.label}>Quantity:</Text>
        <TextInput
          style={styles.input}
          value={quantity}
          keyboardType="numeric"
          onChangeText={setQuantity}
        />
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {success ? <Text style={styles.successText}>{success}</Text> : null}
      <TouchableOpacity style={styles.button} onPress={handleUpdate} disabled={saving || canceling}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Update Quantity</Text>}
      </TouchableOpacity>
      <TouchableOpacity style={styles.cancelButton} onPress={handleCancel} disabled={saving || canceling}>
        {canceling ? <ActivityIndicator color="#fff" /> : <Text style={styles.cancelButtonText}>Cancel Booking</Text>}
      </TouchableOpacity>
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
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#4b5563',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  rowInline: {
    marginBottom: 16,
  },
  label: {
    fontSize: 15,
    color: '#475569',
    fontWeight: '600',
  },
  value: {
    fontSize: 15,
    color: '#111827',
    fontWeight: '600',
  },
  status: {
    color: '#2563eb',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 8,
  },
  button: {
    backgroundColor: '#059669',
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: '#dc2626',
    height: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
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
});

export default BookingDetailsScreen;
