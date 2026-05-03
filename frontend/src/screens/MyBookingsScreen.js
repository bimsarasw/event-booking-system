import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import API from '../api/axiosConfig';

const MyBookingsScreen = ({ navigation }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await API.get('/bookings');
      setBookings(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const renderItem = ({ item }) => {
    const bookingDate = item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'N/A';
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('BookingDetails', { bookingId: item._id || item.id })}
      >
        <View style={styles.row}>
          <Text style={styles.title}>{item.event?.title || item.title || 'Booking'}</Text>
          <Text style={styles.status}>{item.status || 'Pending'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.detail}>Quantity: {item.quantity ?? 'N/A'}</Text>
          <Text style={styles.detail}>Total: ${item.totalPrice?.toFixed(2) ?? '0.00'}</Text>
        </View>
        <Text style={styles.date}>Booked: {bookingDate}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Bookings</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" style={styles.loading} />
      ) : error ? (
        <View style={styles.messageBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchBookings}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item._id || item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.emptyText}>No bookings found.</Text>}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  header: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 18,
  },
  loading: {
    marginTop: 24,
  },
  list: {
    paddingBottom: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    flex: 1,
    marginRight: 12,
  },
  status: {
    fontWeight: '700',
    color: '#2563eb',
  },
  detail: {
    fontSize: 14,
    color: '#374151',
  },
  date: {
    fontSize: 13,
    color: '#6b7280',
  },
  messageBox: {
    alignItems: 'center',
    marginTop: 32,
  },
  errorText: {
    color: '#b91c1c',
    textAlign: 'center',
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: '#059669',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
  emptyText: {
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 32,
  },
});

export default MyBookingsScreen;
