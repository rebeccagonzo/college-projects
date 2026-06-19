import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../../../services/supabaseClient';
import { Await } from 'react-router-dom';

export default function SignupScreen() {
  const nav = useNavigation<any>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const valid = email.trim() !== '' && password.trim() !== '';

  const onSignup = async () => {
    if (!valid || loading) return;
    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        // can add name later on 

      });
      if (error) throw error;

      if (!data.session){
        Alert.alert ('Account created', 'Check your email to confirm, then log in.');
        nav.navigate('Login');
      }
       

    } catch (e:any) {
      Alert.alert('Sign up failed', e?.message ?? 'Please try again.');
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
        <Text style={styles.title}>Create Account</Text>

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
          style={[styles.button, !valid && styles.buttonDisabled]}
          onPress={onSignup}
          disabled={!valid}
        >
          {loading ? <ActivityIndicator /> : <Text style={styles.buttonText}>Sign Up</Text>}
          
        </TouchableOpacity>

        <TouchableOpacity onPress={() => nav.navigate('Login')}>
          <Text style={styles.link}>Already have an account? Log in</Text>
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
    backgroundColor: '#234C6A', // blue from your palette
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
