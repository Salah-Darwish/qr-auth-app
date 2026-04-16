import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Formik } from 'formik';
import * as Yup from 'yup';
import api from '../utils/api';
import { Mail, ArrowLeft } from 'lucide-react-native';

const ForgotPasswordSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email address').required('Email is required'),
});

export default function ForgotPasswordScreen({ navigation }: any) {
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();

  const handleReset = async (values: any) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/forgot-password', { email: values.email.trim() });
      navigation.goBack();
    } catch (error: any) {
      // Handled by global toast interceptor
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.content, { paddingTop: insets.top > 0 ? insets.top + 20 : 60, paddingBottom: Math.max(insets.bottom, 24) }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ArrowLeft color="#F8FAFC" size={24} />
        </TouchableOpacity>

        <View style={styles.headerContainer}>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>Enter your email to receive recovery instructions.</Text>
        </View>

        <Formik
          initialValues={{ email: '' }}
          validationSchema={ForgotPasswordSchema}
          onSubmit={handleReset}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <View style={styles.formContainer}>
              <View style={[styles.inputContainer, touched.email && errors.email ? styles.inputError : null]}>
                <Mail color="#94A3B8" size={20} style={styles.icon} />
                <TextInput
                  style={styles.input}
                  placeholder="Email address"
                  placeholderTextColor="#64748B"
                  onChangeText={handleChange('email')}
                  onBlur={handleBlur('email')}
                  value={values.email}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
              {touched.email && errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

              <TouchableOpacity style={styles.button} onPress={() => handleSubmit()} disabled={loading}>
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>Send Instructions</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </Formik>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  content: { flex: 1, padding: 24, paddingTop: 60 },
  backButton: { marginBottom: 32, width: 40, height: 40, justifyContent: 'center' },
  headerContainer: { marginBottom: 40 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#F8FAFC', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#94A3B8', lineHeight: 24 },
  formContainer: { marginBottom: 24 },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B',
    borderRadius: 12, paddingHorizontal: 16, height: 56,
    borderWidth: 1, borderColor: '#334155',
  },
  inputError: { borderColor: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 12, marginTop: 4, marginLeft: 4, marginBottom: 24 },
  icon: { marginRight: 12 },
  input: { flex: 1, color: '#F8FAFC', fontSize: 16 },
  button: {
    backgroundColor: '#3B82F6', height: 56, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 4, marginTop: 24,
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});
