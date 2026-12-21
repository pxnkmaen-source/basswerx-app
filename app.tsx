import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Svg, { Path, Line, Circle, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

const YELLOW = '#F5D000';
const BG = '#0B0B0C';
const CARD = '#151518';
const BORDER = '#2A2A2F';

const PROFILES = ['DEEP BASS', 'PUNCHY', 'CINEMATIC'] as const;

export default function App() {
  const [subLevel, setSubLevel] = useState(95);
  const [activeProfile, setActiveProfile] = useState<(typeof PROFILES)[number]>('DEEP BASS');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      {/* Header / Logo */}
      <View style={styles.header}>
        <View style={styles.logoBadge}>
          <Ionicons name="pulse" size={26} color={YELLOW} />
        </View>
        <Text style={styles.brand}>BASSWERX</Text>
      </View>

      {/* Frequency Analysis Card */}
      <View style={styles.card}>
        <Text style={styles.peakText}>PEAK: 45Hz @ 146dB</Text>
        <Svg width="100%" height={110} viewBox="0 0 320 110">
          <Defs>
            <SvgGrad id="curveFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={YELLOW} stopOpacity="0.45" />
              <Stop offset="1" stopColor={YELLOW} stopOpacity="0.02" />
            </SvgGrad>
          </Defs>
          <Line x1="0" y1="30" x2="320" y2="30" stroke="#222" strokeWidth="1" />
          <Line x1="0" y1="60" x2="320" y2="60" stroke="#222" strokeWidth="1" />
          <Line x1="0" y1="90" x2="320" y2="90" stroke="#222" strokeWidth="1" />
          <Path
            d="M0 95 L25 88 L48 70 L68 78 L88 45 L105 25 L125 55 L145 72 L165 40 L185 68 L205 52 L225 75 L250 62 L275 82 L300 78 L320 92 L320 110 L0 110 Z"
            fill="url(#curveFill)"
          />
          <Path
            d="M0 95 L25 88 L48 70 L68 78 L88 45 L105 25 L125 55 L145 72 L165 40 L185 68 L205 52 L225 75 L250 62 L275 82 L300 78 L320 92"
            fill="none"
            stroke={YELLOW}
            strokeWidth="2.2"
          />
          <Circle cx="105" cy="25" r="5" fill={YELLOW} />
        </Svg>
        <View style={styles.hzRow}>
          {['20Hz', '32Hz', '45Hz', '60Hz', '80Hz', '120Hz', '200Hz'].map((hz) => (
            <Text key={hz} style={styles.hzText}>{hz}</Text>
          ))}
        </View>
        <Text style={styles.cardFooter}>REAL-TIME FREQUENCY ANALYSIS (dB)</Text>
      </View>

      {/* Telemetry Row */}
      <View style={styles.row}>
        <View style={[styles.card, styles.halfCard]}>
          <Text style={styles.label}>LTO BATTERY VOLTAGE</Text>
          <Text style={styles.bigValue}>16.8V</Text>
        </View>
        <View style={[styles.card, styles.halfCard]}>
          <Text style={styles.label}>CURRENT AMP DRAW</Text>
          <Text style={styles.bigValue}>185A</Text>
        </View>
      </View>

      {/* Sub Bass Level */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.label}>SUB BASS LEVEL</Text>
          <Text style={styles.yellowText}>{subLevel}%</Text>
        </View>
        <View style={styles.sliderRow}>
          <TouchableOpacity onPress={() => setSubLevel((v) => Math.max(0, v - 5))}>
            <Text style={styles.stepBtn}>−</Text>
          </TouchableOpacity>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${subLevel}%` }]} />
          </View>
          <TouchableOpacity onPress={() => setSubLevel((v) => Math.min(100, v + 5))}>
            <Text style={styles.stepBtn}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Bass Profile */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.label}>BASS PROFILE</Text>
          <Text style={styles.yellowText}>SYSTEM GAIN: +14dB</Text>
        </View>
        <View style={styles.profileRow}>
          {PROFILES.map((profile) => {
            const active = profile === activeProfile;
            return (
              <TouchableOpacity
                key={profile}
                onPress={() => setActiveProfile(profile)}
                style={[styles.profileBtn, active && styles.profileBtnActive]}
              >
                <View style={[styles.dot, active && styles.dotActive]} />
                <Text style={[styles.profileText, active && styles.profileTextActive]}>
                  {profile}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* LTO Pack Temp */}
      <View style={styles.card}>
        <Text style={styles.label}>
          LTO PACK TEMP: <Text style={styles.yellowText}>34°C</Text>
        </Text>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.navBar}>
        <Ionicons name="home" size={24} color={YELLOW} />
        <Ionicons name="stats-chart-outline" size={24} color="#777" />
        <Ionicons name="trending-up-outline" size={24} color="#777" />
        <Ionicons name="battery-charging-outline" size={24} color="#777" />
        <Ionicons name="settings-outline" size={24} color="#777" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    paddingHorizontal: 16,
    paddingTop: 12,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginBottom: 8,
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: YELLOW,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    backgroundColor: '#171508',
  },
  brand: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 3,
  },
  card: {
    backgroundColor: CARD,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 14,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfCard: {
    flex: 1,
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  peakText: {
    color: '#EAEAEA',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
  },
  hzRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  hzText: {
    color: '#888',
    fontSize: 10,
  },
  cardFooter: {
    color: '#AAA',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10,
    letterSpacing: 1,
  },
  label: {
    color: '#9A9AA0',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
  bigValue: {
    color: YELLOW,
    fontSize: 30,
    fontWeight: '800',
    marginTop: 4,
  },
  yellowText: {
    color: YELLOW,
    fontSize: 12,
    fontWeight: '700',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepBtn: {
    color: '#EAEAEA',
    fontSize: 24,
    paddingHorizontal: 6,
  },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2A2A2F',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: YELLOW,
    borderRadius: 4,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  profileBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2A2A2F',
    gap: 6,
  },
  profileBtnActive: {
    borderColor: YELLOW,
    backgroundColor: '#221F0B',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#555',
  },
  dotActive: {
    backgroundColor: YELLOW,
  },
  profileText: {
    color: '#777',
    fontSize: 10,
    fontWeight: '700',
  },
  profileTextActive: {
    color: '#FFF',
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
});