import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabs from "./MainTabs";
import WelcomeScreen from "../screens/WelcomeScreen";
import AuthStack from "./AuthStack";
import { supabase } from "../../services/supabaseClient";

type RootStackParamList = {
  Welcome: undefined;
  Auth: undefined;
  Main: undefined;
};

const Root = createNativeStackNavigator<RootStackParamList>();

const SKIP_AUTH = __DEV__ && process.env.EXPO_PUBLIC_SKIP_AUTH === "1";

export default function AppNavigator() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null); // null = unknown

  // Splash timer
  useEffect(() => {
    const t = setTimeout(() => setShowWelcome(false), 4000);
    return () => clearTimeout(t);
  }, []);

  // Listen to Supabase auth
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setIsAuthed(!!data.session));

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthed(!!session);
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  // While splash showing OR auth unknown → just show Welcome
  if (showWelcome || isAuthed === null) {
    return (
      <NavigationContainer>
        <Root.Navigator screenOptions={{ headerShown: false }}>
          <Root.Screen name="Welcome" component={WelcomeScreen} />
        </Root.Navigator>
      </NavigationContainer>
    );
  }

  const shouldShowMain = SKIP_AUTH || isAuthed;

  return (
    <NavigationContainer>
      <Root.Navigator screenOptions={{ headerShown: false }}>
        {shouldShowMain ? (
          // ✅ Only Main when signed in
          <Root.Screen name="Main" component={MainTabs} />
        ) : (
          // ✅ Only Auth when signed out
          <Root.Screen name="Auth" component={AuthStack} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
