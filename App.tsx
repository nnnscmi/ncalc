import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StatusBar, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { AppProvider, useApp } from './src/AppContext';
import { GlassPanel, Logo, Toast } from './src/components/Glass';
import Calculator from './src/screens/Calculator';
import Converter from './src/screens/Converter';
import History from './src/screens/History';
import Settings from './src/screens/Settings';

type Tab = 'calc' | 'convert' | 'history' | 'settings';
const TABS: [Tab, string, string][] = [['calc', '＝', 'Calc'], ['convert', '⇄', 'Convert'], ['history', '◷', 'History'], ['settings', '⚙', 'Settings']];

function Splash() {
  const o = useSharedValue(0);
  useEffect(() => { o.value = withTiming(1, { duration: 450 }); }, []);
  const a = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ scale: 0.85 + 0.15 * o.value }] }));
  return (
    <LinearGradient colors={['#05080f', '#0a1222', '#0d1a33']} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ alignItems: 'center' }, a]}>
        <Logo size={92} /><Text style={{ color: '#fff', fontSize: 30, fontWeight: '300', letterSpacing: 4, marginTop: 16 }}>Ncalc</Text>
      </Animated.View>
    </LinearGradient>
  );
}

function Shell() {
  const { ready, theme, accent, setPending, animMs, addFav } = useApp();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('calc');
  const [splash, setSplash] = useState(true);
  const [toastText, setToast] = useState<string | null>(null);
  const [favValue, setFavValue] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const timer = useRef<any>();
  const toast = useCallback((t: string) => { setToast(t); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(null), 1100); }, []);

  useEffect(() => { if (ready) { const t = setTimeout(() => setSplash(false), 700); return () => clearTimeout(t); } }, [ready]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (favValue !== null) { setFavValue(null); return true; }
      if (tab !== 'calc') { setTab('calc'); return true; }
      return false; // exit app from the calculator
    });
    return () => sub.remove();
  }, [tab, favValue]);

  if (!ready || splash) return <Splash />;
  return (
    <LinearGradient colors={theme.bg} style={{ flex: 1, paddingTop: insets.top }}>
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, height: 48 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Logo size={26} /><Text style={{ color: theme.text, fontSize: 18, fontWeight: '500', letterSpacing: 1 }}>Ncalc</Text></View>
      </View>
      <Toast text={toastText} />
      <Animated.View key={tab} entering={FadeIn.duration(animMs)} style={{ flex: 1 }}>
        {/* Calculator stays mounted so the expression survives tab switches */}
        <View style={{ flex: 1, display: tab === 'calc' ? 'flex' : 'none' }}><Calculator toast={toast} openFav={(v) => { setNote(''); setFavValue(v); }} /></View>
        {tab === 'convert' && <Converter toast={toast} />}
        {tab === 'history' && <History toast={toast} onRecall={() => setTab('calc')} />}
        {tab === 'settings' && <Settings toast={toast} />}
      </Animated.View>
      <GlassPanel strong style={{ marginHorizontal: 14, marginBottom: Math.max(insets.bottom, 8), flexDirection: 'row', borderRadius: 26 }}>
        {TABS.map(([id, ic, label]) => (
          <Pressable key={id} onPress={() => setTab(id)} style={{ flex: 1, alignItems: 'center', paddingVertical: 8 }}>
            <Text style={{ fontSize: 20, color: tab === id ? accent : theme.sub }}>{ic}</Text>
            <Text style={{ fontSize: 11, color: tab === id ? accent : theme.sub }}>{label}</Text>
          </Pressable>
        ))}
      </GlassPanel>
      {favValue !== null && (
        <Animated.View entering={FadeIn.duration(animMs)} exiting={FadeOut.duration(animMs)} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 }}>
          <GlassPanel strong style={{ padding: 18, backgroundColor: theme.isDark ? '#141b2e' : '#fff' }}>
            <Text style={{ color: theme.sub }}>Save to favorites</Text>
            <Text style={{ color: theme.text, fontSize: 32, fontWeight: '300', marginVertical: 6 }}>{favValue}</Text>
            <TextInput autoFocus value={note} onChangeText={setNote} placeholder="Description (optional)" placeholderTextColor={theme.sub} style={{ color: theme.text, fontSize: 16, borderBottomWidth: 1, borderColor: theme.border, paddingVertical: 8 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 22, marginTop: 16 }}>
              <Pressable onPress={() => setFavValue(null)}><Text style={{ color: theme.sub, fontSize: 16 }}>Cancel</Text></Pressable>
              <Pressable onPress={() => { addFav(favValue, note.trim()); setFavValue(null); toast('Saved ★'); }}><Text style={{ color: accent, fontSize: 16, fontWeight: '600' }}>Save</Text></Pressable>
            </View>
          </GlassPanel>
        </Animated.View>
      )}
    </LinearGradient>
  );
}

export default function App() {
  return <SafeAreaProvider><AppProvider><Shell /></AppProvider></SafeAreaProvider>;
}
