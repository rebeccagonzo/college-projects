import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet,ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../../../services/supabaseClient';

export default function LoginScreen() {
  const nav = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const valid = email.trim() !== '' && password.trim() !== '';

  const resendConfirmation = async (addr: string) => {
    const clean = addr.trim().toLowerCase();
    const { error } = await supabase.auth.resend({ type: 'signup', email: clean });
    if (error) Alert.alert('Couldn’t resend', error.message);
    else Alert.alert('Sent', `Check ${clean} for the confirmation link.`);
  };


  const onLogin = async () => {
    if (!valid || loading) return;
    try{
      setLoading(true);
      const cleanEmail = email.trim().toLowerCase();
      const { error } = await supabase.auth.signInWithPassword({email: cleanEmail,password});
      if (error) throw error;

    } catch (e: any) {
      const msg = String(e?.message || '').toLowerCase();

      if (msg.includes('email not confirmed') || msg.includes('not confirmed')) {
        Alert.alert(
          'Confirm your email',
          'You need to verify yout email before logging in.',
          [
            {text: 'Resend email', onPress: () => resendConfirmation(email) },
            {text: 'ok'},
          ]
        );
      } else if (msg.includes('Invalid login credentials')) {
        Alert.alert('Login failed', 'Incorrect email or password.');
      }else {
        Alert.alert('Login failed', e?.message ?? 'Please try again.');
      }
    } finally {
      setLoading(false);
    }
    
    
  };


  return (
    <LinearGradient
    colors={['#234C6A', '#456882', '#D2C1B6' ]}
    style={styles.container}
    start={{ x: 1, y: 1 }}
    end={{ x: 1, y: 0 }}
    >
      <View style={styles.center}>
        <Text style={styles.title}>Sign In</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor="#E5E7EB"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor="#E5E7EB"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />

        <TouchableOpacity
          style={[styles.button, (!valid || loading) && styles.buttonDisabled]}
          onPress={onLogin}
          disabled={!valid || loading}
        >
          {loading ? <ActivityIndicator /> : <Text style={styles.buttonText}>Log In </Text>}
          
        </TouchableOpacity>

        <TouchableOpacity onPress={() => nav.navigate('Signup')}>
          <Text style={styles.link}>Need an account? Sign up</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: '700', color: '#FFFFFF', marginBottom: 20 },
  input: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    color: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#234C6A', // palette blue
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  link: { color: '#D2C1B6', marginTop: 16, fontSize: 14 },
});
