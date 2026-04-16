import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';
import { LogOut, ScanLine } from 'lucide-react-native';
import { useAuthStore } from '../store/useAuthStore';
import { useQRWebSocket } from '../utils/socket';
import api from '../utils/api';

export default function HomeScreen() {
  const { user, token, logoutState } = useAuthStore();
  const { qrUUID, error: wsError } = useQRWebSocket(token);
  const [fallbackUUID, setFallbackUUID] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // Initial fetch in case WS takes time
    const fetchCurrentQR = async () => {
      try {
        const response = await api.get('/qr/current');
        setFallbackUUID(response.data.uuid);
      } catch (e) {
        console.error('Failed to fetch initial QR', e);
      } finally {
        setLoading(false);
      }
    };
    fetchCurrentQR();
  }, []);

  const handleLogout = async () => {
    await logoutState();
  };

  const activeUUID = qrUUID || fallbackUUID;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top > 0 ? insets.top + 10 : 60 }]}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.email} numberOfLines={1}>{user?.email}</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut color="#EF4444" size={24} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.qrCard}>
          <View style={styles.qrHeader}>
            <ScanLine color="#3B82F6" size={24} />
            <Text style={styles.qrTitle}>Your Access Pass</Text>
          </View>
          
          <View style={styles.qrContainer}>
            {loading ? (
              <ActivityIndicator size="large" color="#3B82F6" />
            ) : activeUUID ? (
              <QRCode
                value={`https://qr-auth.app/verify?token=${activeUUID}`}
                size={220}
                color="#0F172A"
                backgroundColor="#FFFFFF"
              />
            ) : (
              <Text style={styles.errorText}>Could not load QR code</Text>
            )}
          </View>

          <Text style={styles.instruction}>
            Scan this code to verify your identity. It automagically updates every 60 seconds.
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#1E293B',
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  greeting: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 4,
  },
  email: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
    maxWidth: 250,
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#451a1a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  qrCard: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 32,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#334155',
  },
  qrHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  qrTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginLeft: 12,
  },
  qrContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 32,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    minHeight: 252,
    minWidth: 252,
    justifyContent: 'center',
    alignItems: 'center',
  },
  instruction: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 20,
  },
  errorText: {
    color: '#EF4444',
  }
});
