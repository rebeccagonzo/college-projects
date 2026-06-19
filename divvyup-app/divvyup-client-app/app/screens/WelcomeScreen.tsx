import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function WelcomeScreen() {
  const letters = "DivvyUp".split("");
  const animations = letters.map(() => useRef(new Animated.Value(0)).current);

  useEffect(() => {
    const animationsSeq = animations.map((anim, i) =>
      Animated.sequence([
        Animated.delay(i * 150), // stagger
        Animated.timing(anim, { toValue: -20, duration: 300, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 300, useNativeDriver: true }),
      ])
    );

    Animated.stagger(100, animationsSeq).start();
  }, []);

  return (
    <LinearGradient
      colors={['#1B3C53', '#234C6A', '#456882', '#D2C1B6']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.center}>
        <View style={{ flexDirection: 'row' }}>
          {letters.map((char, i) => (
            <Animated.Text
              key={i}
              style={[
                styles.title,
                { transform: [{ translateY: animations[i] }] },
              ]}
            >
              {char}
            </Animated.Text>
          ))}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: {
    fontSize: 60,
    fontFamily: 'Poppins_700Bold',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
});
