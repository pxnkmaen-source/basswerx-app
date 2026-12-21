import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Linking,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, {
  Defs,
  LinearGradient as SvgGrad,
  Line,
  Path,
  Polygon,
  Rect,
  Stop,
} from 'react-native-svg';
import Slider from '@react-native-community/slider';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

type TabKey = 'sinus' | 'calc' | 'setup' | 'pro';
type CalcMode = 'power' | 'box';
type LangKey = 'de' | 'en' | 'ru';
type ThemeKey = 'yellow' | 'blue' | 'red' | 'green';

interface ThemePalette {
  key: ThemeKey;
  label: string;
  accent: string;
  accentText: string;
  bg: string;
  card: string;
  cardElevated: string;
  border: string;
  muted: string;
  text: string;
  stripeA: string;
  stripeB: string;
}

const INSTA_HANDLE = 'loadednatty';

const THEMES: Record<ThemeKey, ThemePalette> = {
  yellow: {
    key: 'yellow',
    label: 'Gold Carbon',
    accent: '#F5D000',
    accentText: '#0B0B0C',
    bg: '#0B0B0C',
    card: 'rgba(20, 20, 24, 0.92)',
    cardElevated: '#1A1A20',
    border: '#26262E',
    muted: '#9494A0',
    text: '#FFFFFF',
    stripeA: '#F5D000',
    stripeB: '#121215',
  },
  blue: {
    key: 'blue',
    label: 'Cyber Carbon',
    accent: '#00D4FF',
    accentText: '#06121A',
    bg: '#060A10',
    card: 'rgba(13, 21, 32, 0.92)',
    cardElevated: '#132030',
    border: '#1F3147',
    muted: '#829AB1',
    text: '#F0F7FF',
    stripeA: '#FF3B30',
    stripeB: '#121215',
  },
  red: {
    key: 'red',
    label: 'Crimson Carbon',
    accent: '#FF3B30',
    accentText: '#FFFFFF',
    bg: '#0C0708',
    card: 'rgba(24, 15, 17, 0.92)',
    cardElevated: '#231618',
    border: '#3A2326',
    muted: '#A88E91',
    text: '#FFF5F5',
    stripeA: '#FF3B30',
    stripeB: '#121215',
  },
  green: {
    key: 'green',
    label: 'Acid Carbon',
    accent: '#39FF14',
    accentText: '#061405',
    bg: '#070C07',
    card: 'rgba(15, 24, 15, 0.92)',
    cardElevated: '#162416',
    border: '#253D25',
    muted: '#8AA68A',
    text: '#F2FFF2',
    stripeA: '#F5D000',
    stripeB: '#121215',
  },
};

const I18N: Record<
  LangKey,
  {
    helloNoName: string;
    helloWithName: (name: string) => string;
    standby: string;
    live: (hz: number) => string;
    tabs: { sinus: string; calc: string; setup: string; pro: string };
    sinusTitle: string;
    outputLevel: string;
    startTone: string;
    stopTone: string;
    quickSelect: string;
    dangerTitle: string;
    calcPower: string;
    calcBox: string;
    addCar: string;
    closeForm: string;
    editData: string;
    deleteCar: string;
    save: string;
    cancel: string;
    settings: string;
    settingsName: string;
    settingsNamePlaceholder: string;
    settingsTheme: string;
    settingsLang: string;
    settingsFreqRange: string;
    settingsMinHz: string;
    settingsMaxHz: string;
    settingsApply: string;
    settingsClose: string;
    proBadge: string;
    proTitle: string;
    proSubtitle: string;
    proRiskTitle: string;
    proRiskDesc: string;
    proFeaturesTitle: string;
    proFeatures: string[];
    proNoTx: string;
    proNoTxMeta: string;
    proWithTx: string;
    proWithTxMeta: string;
    proPerMonth: string;
    proPopular: string;
    proLocked: string;
    instaSupportText: string;
    instaSupportCta: string;
  }
> = {
  de: {
    helloNoName: 'Hallo!',
    helloWithName: (name) => `Hallo ${name}!`,
    standby: 'Standby',
    live: (hz) => `${hz} Hz live`,
    tabs: { sinus: 'Sinus', calc: 'Rechner', setup: 'Setup', pro: 'Pro' },
    sinusTitle: 'Sinus-Generator',
    outputLevel: 'Output-Pegel',
    startTone: 'Sinus starten',
    stopTone: 'Ton stoppen',
    quickSelect: 'Schnellwahl',
    dangerTitle: 'GEFAHR: 5–25 HZ ZONE',
    calcPower: 'Strom & Gain',
    calcBox: 'Gehäuse-Rechner',
    addCar: 'Fahrzeug hinzufügen',
    closeForm: 'Formular schließen',
    editData: 'Daten bearbeiten',
    deleteCar: 'Löschen',
    save: 'Speichern',
    cancel: 'Abbrechen',
    settings: 'Einstellungen',
    settingsName: 'Dein Name (für Begrüßung)',
    settingsNamePlaceholder: 'z. B. Marco (leer = nur „Hallo!“)',
    settingsTheme: 'Carbon Farb-Kombination',
    settingsLang: 'Sprache',
    settingsFreqRange: 'Sinus Frequenzbereich (5 – 20000 Hz)',
    settingsMinHz: 'Min Hz (mind. 5)',
    settingsMaxHz: 'Max Hz (max. 20000)',
    settingsApply: 'Übernehmen',
    settingsClose: 'Schließen',
    proBadge: 'SYSTEM-SCHUTZ & LIVE-TELEMETRIE',
    proTitle: 'basswerx Pro',
    proSubtitle: 'Volle Kontrolle, bevor es teuer wird.',
    proRiskTitle: 'Ohne Live-Werte fährst du blind.',
    proRiskDesc:
      'Ein kurzer Spannungseinbruch, zu heiße LTO-Zellen oder unbemerktes Clipping kosten schnell Endstufe oder Schwingspule. Mit Pro siehst du kritische Werte sofort in Echtzeit.',
    proFeaturesTitle: 'Das bekommst du mit Pro',
    proFeatures: [
      'Echtzeit-Überwachung von Spannung & Lastspitzen',
      'LTO-Temperatur- & Zellen-Check mit Alarm-Warnung',
      'Clipping- & Subsonic-Frühwarnung bei Tiefbass',
      'SPL- & Setup-Logs für jedes deiner Fahrzeuge',
    ],
    proNoTx: 'Pro Jahres-Abo',
    proNoTxMeta: '1 Jahr Laufzeit · Ohne Transmitter · Alle App-Pro-Features',
    proWithTx: 'Pro + Transmitter',
    proWithTxMeta: '1 Jahr Laufzeit · Hardware-Wert 129,99 € (Konzept-Vorschau)',
    proPerMonth: '/ Monat',
    proPopular: 'EMPFOHLEN',
    proLocked: 'Vorschau – Abo noch nicht verfügbar',
    instaSupportText: 'Zur Unterstützung gerne auf Instagram kontaktieren.',
    instaSupportCta: `@${INSTA_HANDLE} auf Instagram öffnen`,
  },
  en: {
    helloNoName: 'Hello!',
    helloWithName: (name) => `Hello ${name}!`,
    standby: 'Standby',
    live: (hz) => `${hz} Hz live`,
    tabs: { sinus: 'Sine', calc: 'Calc', setup: 'Setup', pro: 'Pro' },
    sinusTitle: 'Sine Generator',
    outputLevel: 'Output Level',
    startTone: 'Start Sine',
    stopTone: 'Stop Tone',
    quickSelect: 'Quick Select',
    dangerTitle: 'DANGER: 5–25 HZ ZONE',
    calcPower: 'Power & Gain',
    calcBox: 'Box Calc',
    addCar: 'Add Vehicle',
    closeForm: 'Close Form',
    editData: 'Edit Data',
    deleteCar: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    settings: 'Settings',
    settingsName: 'Your Name (Greeting)',
    settingsNamePlaceholder: 'e.g. Marco (empty = "Hello!")',
    settingsTheme: 'Carbon Color Theme',
    settingsLang: 'Language',
    settingsFreqRange: 'Sine Frequency Range (5 – 20000 Hz)',
    settingsMinHz: 'Min Hz (min. 5)',
    settingsMaxHz: 'Max Hz (max. 20000)',
    settingsApply: 'Apply',
    settingsClose: 'Close',
    proBadge: 'SYSTEM PROTECTION & TELEMETRY',
    proTitle: 'basswerx Pro',
    proSubtitle: 'Full control before things get expensive.',
    proRiskTitle: 'Without live data, you are flying blind.',
    proRiskDesc:
      'Voltage drops, hot LTO banks or unnoticed clipping can kill your amp or voice coil in seconds. Pro tracks critical limits in real time.',
    proFeaturesTitle: 'What you get with Pro',
    proFeatures: [
      'Real-time voltage & peak load monitoring',
      'LTO temperature & cell health alerts',
      'Clipping & subsonic warning on deep bass',
      'SPL & setup history for every vehicle',
    ],
    proNoTx: 'Pro Yearly',
    proNoTxMeta: '1-year term · No transmitter · All Pro app features',
    proWithTx: 'Pro + Transmitter',
    proWithTxMeta: '1-year term · Hardware value €129.99 (preview concept)',
    proPerMonth: '/ month',
    proPopular: 'POPULAR',
    proLocked: 'Preview – Subscription not available yet',
    instaSupportText: 'For support, feel free to contact us on Instagram.',
    instaSupportCta: `Open @${INSTA_HANDLE} on Instagram`,
  },
  ru: {
    helloNoName: 'Привет!',
    helloWithName: (name) => `Привет, ${name}!`,
    standby: 'Ожидание',
    live: (hz) => `${hz} Гц`,
    tabs: { sinus: 'Синус', calc: 'Расчёт', setup: 'Авто', pro: 'Pro' },
    sinusTitle: 'Генератор синуса',
    outputLevel: 'Уровень сигнала',
    startTone: 'Запустить',
    stopTone: 'Остановить',
    quickSelect: 'Быстрый выбор',
    dangerTitle: 'ОПАСНО: 5–25 ГЦ',
    calcPower: 'Ток и Gain',
    calcBox: 'Расчёт короба',
    addCar: 'Добавить авто',
    closeForm: 'Закрыть форму',
    editData: 'Изменить',
    deleteCar: 'Удалить',
    save: 'Сохранить',
    cancel: 'Отмена',
    settings: 'Настройки',
    settingsName: 'Твоё имя (приветствие)',
    settingsNamePlaceholder: 'напр. Marco (пусто = «Привет!»)',
    settingsTheme: 'Карбоновая тема',
    settingsLang: 'Язык',
    settingsFreqRange: 'Диапазон синуса (5 – 20000 Гц)',
    settingsMinHz: 'Мин Гц (от 5)',
    settingsMaxHz: 'Макс Гц (до 20000)',
    settingsApply: 'Применить',
    settingsClose: 'Закрыть',
    proBadge: 'ЗАЩИТА СИСТЕМЫ И ТЕЛЕМЕТРИЯ',
    proTitle: 'basswerx Pro',
    proSubtitle: 'Полный контроль, пока не стало дорого.',
    proRiskTitle: 'Без живых данных ты едешь вслепую.',
    proRiskDesc:
      'Просадки, перегрев LTO или клип могут мгновенно спалить усилитель или катушку. Pro показывает критические значения в реальном времени.',
    proFeaturesTitle: 'Что даёт Pro',
    proFeatures: [
      'Контроль напряжения и пиковых нагрузок',
      'Температура LTO и оповещения о перегреве',
      'Предупреждения о клипе и инфрабасе',
      'Логи SPL и конфигов для каждого авто',
    ],
    proNoTx: 'Pro на год',
    proNoTxMeta: 'Срок 1 год · Без трансмиттера · Все Pro-функции',
    proWithTx: 'Pro + трансмиттер',
    proWithTxMeta: 'Срок 1 год · Железо на 129,99 € (превью-концепт)',
    proPerMonth: '/ мес.',
    proPopular: 'ХИТ',
    proLocked: 'Превью – подписка пока недоступна',
    instaSupportText: 'Для поддержки напиши нам в Instagram.',
    instaSupportCta: `Открыть @${INSTA_HANDLE} в Instagram`,
  },
};

interface CarSetup {
  id: string;
  name: string;
  year: string;
  sub: string;
  amp: string;
  powerBank: string;
  spl: string;
  notes: string;
}

const FREQ_PRESETS = [20, 28, 32, 35, 40, 45, 50, 60];

const INITIAL_CARS: CarSetup[] = [
  {
    id: 'golf4',
    name: 'VW Golf 4 1.6',
    year: '2003',
    sub: 'GZNW 15Xmax',
    amp: 'GZCA 13000.M1',
    powerBank: '18x Yinlong LTO',
    spl: '147.0 dB',
    notes: 'Fiberglass Doorboards, 50/70 mm²',
  },
  {
    id: 'golf3',
    name: 'VW Golf 3 Avenue 1.8',
    year: '1996',
    sub: 'Daily Stage',
    amp: 'Mono Class-D',
    powerBank: 'Starter + Zusatz',
    spl: '—',
    notes: 'Backup / Projektfahrzeug',
  },
];

const AUDIO_HTML = `
<!DOCTYPE html>
<html>
  <head><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
  <body style="background:#000;margin:0;">
    <script>
      let ctx = null;
      let osc = null;
      let gain = null;

      function ensureCtx() {
        if (!ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          ctx = new AudioCtx();
        }
        if (ctx.state === 'suspended') ctx.resume();
      }

      window.startTone = function(freq, vol) {
        ensureCtx();
        if (!osc) {
          osc = ctx.createOscillator();
          gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);
          gain.gain.setValueAtTime(0.0001, ctx.currentTime);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
        } else {
          osc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.02);
        }
        gain.gain.setTargetAtTime(Math.max(0.0001, Math.min(1, vol)), ctx.currentTime, 0.03);
      };

      window.setTone = function(freq, vol) {
        if (osc && gain && ctx) {
          osc.frequency.setTargetAtTime(freq, ctx.currentTime, 0.015);
          gain.gain.setTargetAtTime(Math.max(0.0001, Math.min(1, vol)), ctx.currentTime, 0.02);
        }
      };

      window.stopTone = function() {
        if (gain && ctx) {
          gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03);
          const oldOsc = osc;
          setTimeout(() => {
            try { oldOsc && oldOsc.stop(); } catch(e) {}
            try { oldOsc && oldOsc.disconnect(); } catch(e) {}
          }, 80);
          osc = null;
          gain = null;
        }
      };
    </script>
  </body>
</html>
`;

function ForgedCarbonBackground({ theme }: { theme: ThemePalette }) {
  const flakes = useMemo(() => {
    const items: {
      key: string;
      points: string;
      fillOpacity: number;
      strokeOpacity: number;
    }[] = [];

    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const cols = 12;
    const rows = 24;
    const cellW = 36;
    const cellH = 36;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = c * cellW + (r % 2 === 0 ? 0 : cellW * 0.5) + (rand() - 0.5) * 14;
        const cy = r * cellH + (rand() - 0.5) * 14;
        const len = 14 + rand() * 18;
        const thick = 4 + rand() * 6;
        const angle = (rand() - 0.5) * 1.35;

        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const rot = (x: number, y: number) =>
          `${(cx + x * cos - y * sin).toFixed(1)},${(cy + x * sin + y * cos).toFixed(1)}`;

        const p1 = rot(-len * 0.5, -thick * 0.5);
        const p2 = rot(len * 0.45, -thick * 0.65);
        const p3 = rot(len * 0.5, thick * 0.45);
        const p4 = rot(-len * 0.45, thick * 0.6);

        items.push({
          key: `${r}-${c}`,
          points: `${p1} ${p2} ${p3} ${p4}`,
          fillOpacity: 0.028 + rand() * 0.055,
          strokeOpacity: 0.045 + rand() * 0.065,
        });
      }
    }
    return items;
  }, []);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 432 864" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <SvgGrad id="carbonFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={theme.bg} stopOpacity="0.22" />
            <Stop offset="0.55" stopColor={theme.bg} stopOpacity="0.55" />
            <Stop offset="1" stopColor={theme.bg} stopOpacity="0.88" />
          </SvgGrad>
        </Defs>
        <Rect width="432" height="864" fill={theme.bg} />
        {flakes.map((f) => (
          <Polygon
            key={f.key}
            points={f.points}
            fill={theme.accent}
            fillOpacity={f.fillOpacity}
            stroke={theme.accent}
            strokeOpacity={f.strokeOpacity}
            strokeWidth="0.45"
          />
        ))}
        <Rect width="432" height="864" fill="url(#carbonFade)" />
      </Svg>
    </View>
  );
}

function SineWavePreview({
  freq,
  active,
  danger,
  dangerTitle,
  theme,
}: {
  freq: number;
  active: boolean;
  danger: boolean;
  dangerTitle: string;
  theme: ThemePalette;
}) {
  const [phase, setPhase] = useState(0);
  const tapeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    let last = Date.now();
    const tick = () => {
      const now = Date.now();
      const dt = (now - last) / 1000;
      last = now;
      const speed = 4.5 + Math.min(8, freq / 25);
      setPhase((p) => (p + dt * speed) % (Math.PI * 2));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, freq]);

  useEffect(() => {
    if (!danger) return;
    tapeAnim.setValue(0);
    const loop = Animated.loop(
      Animated.timing(tapeAnim, {
        toValue: -48,
        duration: 850,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [danger, tapeAnim]);

  const pathData = useMemo(() => {
    const w = 320;
    const h = 98;
    const mid = h / 2;
    const amp = active ? 34 : 18;
    const cycles = Math.max(1.5, Math.min(10, freq / 18 + 1));
    let d = `M 0 ${mid}`;
    for (let x = 0; x <= w; x += 4) {
      const y = mid + Math.sin((x / w) * cycles * Math.PI * 2 - phase) * amp;
      d += ` L ${x} ${y.toFixed(1)}`;
    }
    return d;
  }, [freq, active, phase]);

  const stripes = Array.from({ length: 24 }, (_, i) => i);

  return (
    <View
      style={[
        styles.waveBox,
        {
          borderColor: danger ? theme.stripeA : theme.border,
          borderWidth: danger ? 1.5 : 1,
          backgroundColor: 'rgba(0,0,0,0.42)',
        },
      ]}
    >
      {danger && (
        <View style={styles.tapeStrip}>
          <Animated.View style={[styles.tapeTrack, { transform: [{ translateX: tapeAnim }] }]}>
            {stripes.map((i) => (
              <View
                key={`t-${i}`}
                style={[
                  styles.stripeBlock,
                  { backgroundColor: i % 2 === 0 ? theme.stripeA : theme.stripeB },
                ]}
              />
            ))}
          </Animated.View>
        </View>
      )}

      <View style={styles.waveInner}>
        {danger && (
          <View style={styles.dangerBadge}>
            <Ionicons name="warning" size={12} color={theme.stripeB} />
            <Text style={[styles.dangerBadgeText, { color: theme.stripeB }]}>
              {dangerTitle}
            </Text>
          </View>
        )}

        <Svg width="100%" height={98} viewBox="0 0 320 98">
          <Defs>
            <SvgGrad id="waveGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={danger ? theme.stripeA : theme.accent} stopOpacity="0.28" />
              <Stop offset="0.5" stopColor={danger ? theme.stripeA : theme.accent} stopOpacity="1" />
              <Stop offset="1" stopColor={danger ? theme.stripeA : theme.accent} stopOpacity="0.28" />
            </SvgGrad>
          </Defs>
          <Line
            x1="0"
            y1="49"
            x2="320"
            y2="49"
            stroke={theme.border}
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <Path
            d={pathData}
            fill="none"
            stroke="url(#waveGrad)"
            strokeWidth={active ? 3.5 : 2}
          />
        </Svg>
      </View>

      {danger && (
        <View style={styles.tapeStrip}>
          <Animated.View style={[styles.tapeTrack, { transform: [{ translateX: tapeAnim }] }]}>
            {stripes.map((i) => (
              <View
                key={`b-${i}`}
                style={[
                  styles.stripeBlock,
                  { backgroundColor: i % 2 === 0 ? theme.stripeB : theme.stripeA },
                ]}
              />
            ))}
          </Animated.View>
        </View>
      )}
    </View>
  );
}

function FieldLabelWithHelp({
  label,
  helpKey,
  activeHelp,
  onToggleHelp,
  theme,
}: {
  label: string;
  helpKey: string;
  activeHelp: string | null;
  onToggleHelp: (key: string) => void;
  theme: ThemePalette;
}) {
  const isOpen = activeHelp === helpKey;
  return (
    <View style={styles.labelRow}>
      <Text style={[styles.inputLabel, { color: theme.text }]}>{label}</Text>
      <TouchableOpacity
        style={[
          styles.helpBtn,
          { backgroundColor: theme.cardElevated, borderColor: theme.border },
          isOpen && { backgroundColor: theme.accent, borderColor: theme.accent },
        ]}
        onPress={() => onToggleHelp(helpKey)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text
          style={[
            styles.helpBtnText,
            { color: isOpen ? theme.accentText : theme.accent },
          ]}
        >
          ?
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('sinus');

  // App-Einstellungen
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [userName, setUserName] = useState('');
  const [themeKey, setThemeKey] = useState<ThemeKey>('yellow');
  const [lang, setLang] = useState<LangKey>('de');
  const [minHz, setMinHz] = useState(5);
  const [maxHz, setMaxHz] = useState(100);
  const [minHzInput, setMinHzInput] = useState('5');
  const [maxHzInput, setMaxHzInput] = useState('100');

  const theme = THEMES[themeKey];
  const t = I18N[lang];

  // Sinus State
  const webViewRef = useRef<WebView>(null);
  const [freq, setFreq] = useState<number>(35);
  const [volume, setVolume] = useState<number>(0.65);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const inDangerZone = freq >= 5 && freq <= 25;

  // Rechner State
  const [calcMode, setCalcMode] = useState<CalcMode>('power');
  const [activeHelp, setActiveHelp] = useState<string | null>(null);
  const [watts, setWatts] = useState<string>('3000');
  const [voltage, setVoltage] = useState<string>('13.8');
  const [ohm, setOhm] = useState<string>('1');

  // Gehäuse-Rechner
  const [boxLengthCm, setBoxLengthCm] = useState<string>('80');
  const [boxWidthCm, setBoxWidthCm] = useState<string>('45');
  const [boxHeightCm, setBoxHeightCm] = useState<string>('42');
  const [wallMm, setWallMm] = useState<string>('21');
  const [portDispL, setPortDispL] = useState<string>('8');
  const [subDispL, setSubDispL] = useState<string>('5');

  // Setup / Fahrzeuge State
  const [cars, setCars] = useState<CarSetup[]>(INITIAL_CARS);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({ golf4: true });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<CarSetup | null>(null);
  const [showAddCar, setShowAddCar] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');
  const [newYear, setNewYear] = useState<string>('');
  const [newSub, setNewSub] = useState<string>('');
  const [newAmp, setNewAmp] = useState<string>('');
  const [newPower, setNewPower] = useState<string>('');
  const [newSpl, setNewSpl] = useState<string>('');
  const [newNotes, setNewNotes] = useState<string>('');

  // Pro Vorschau
  const [selectedPlan, setSelectedPlan] = useState<'standard' | 'bundle'>('bundle');
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);

  const openInstagramSupport = async () => {
    const appUrl = `instagram://user?username=${INSTA_HANDLE}`;
    const webUrl = `https://www.instagram.com/${INSTA_HANDLE}/`;
    try {
      const canOpen = await Linking.canOpenURL(appUrl);
      await Linking.openURL(canOpen ? appUrl : webUrl);
    } catch {
      await Linking.openURL(webUrl);
    }
  };

  const toggleHelp = (key: string) => {
    setActiveHelp((prev) => (prev === key ? null : key));
  };

  const applyFreqRange = () => {
    const rawMin = parseInt(minHzInput, 10);
    const rawMax = parseInt(maxHzInput, 10);
    const nextMin = Number.isFinite(rawMin) ? Math.max(5, Math.min(19999, rawMin)) : 5;
    const nextMax = Number.isFinite(rawMax) ? Math.max(nextMin + 1, Math.min(20000, rawMax)) : 100;
    setMinHz(nextMin);
    setMaxHz(nextMax);
    setMinHzInput(String(nextMin));
    setMaxHzInput(String(nextMax));
    const clampedFreq = Math.max(nextMin, Math.min(nextMax, freq));
    if (clampedFreq !== freq) {
      updateAudio(clampedFreq, volume, isPlaying);
    }
  };

  const updateAudio = (nextFreq: number, nextVol: number, playing: boolean) => {
    const clamped = Math.max(minHz, Math.min(maxHz, Math.round(nextFreq)));
    setFreq(clamped);
    if (playing) {
      webViewRef.current?.injectJavaScript(`window.setTone(${clamped}, ${nextVol.toFixed(2)}); true;`);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      webViewRef.current?.injectJavaScript(`window.stopTone(); true;`);
      setIsPlaying(false);
    } else {
      webViewRef.current?.injectJavaScript(`window.startTone(${freq}, ${volume.toFixed(2)}); true;`);
      setIsPlaying(true);
    }
  };

  const handleVolume = (v: number) => {
    setVolume(v);
    if (isPlaying) {
      webViewRef.current?.injectJavaScript(`window.setTone(${freq}, ${v.toFixed(2)}); true;`);
    }
  };

  // Strom & Gain
  const wNum = parseFloat(watts.replace(',', '.')) || 0;
  const vNum = parseFloat(voltage.replace(',', '.')) || 1;
  const oNum = parseFloat(ohm.replace(',', '.')) || 1;
  const amps = wNum > 0 && vNum > 0 ? wNum / vNum : 0;
  const targetVolt = wNum > 0 && oNum > 0 ? Math.sqrt(wNum * oNum) : 0;
  const fuseRec = Math.ceil((amps * 1.25) / 25) * 25;

  // Gehäuse-Volumen
  const wallCm = (parseFloat(wallMm.replace(',', '.')) || 0) / 10;
  const innerL = Math.max(0, (parseFloat(boxLengthCm.replace(',', '.')) || 0) - wallCm * 2);
  const innerW = Math.max(0, (parseFloat(boxWidthCm.replace(',', '.')) || 0) - wallCm * 2);
  const innerH = Math.max(0, (parseFloat(boxHeightCm.replace(',', '.')) || 0) - wallCm * 2);
  const grossLiters = (innerL * innerW * innerH) / 1000;
  const portL = Math.max(0, parseFloat(portDispL.replace(',', '.')) || 0);
  const subL = Math.max(0, parseFloat(subDispL.replace(',', '.')) || 0);
  const netLiters = Math.max(0, grossLiters - portL - subL);

  const toggleCar = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const startEditCar = (car: CarSetup) => {
    setExpandedIds((prev) => ({ ...prev, [car.id]: true }));
    setEditingId(car.id);
    setEditDraft({ ...car });
  };

  const cancelEditCar = () => {
    setEditingId(null);
    setEditDraft(null);
  };

  const saveEditCar = () => {
    if (!editDraft || !editDraft.name.trim()) return;
    setCars((prev) =>
      prev.map((item) =>
        item.id === editDraft.id
          ? {
              ...editDraft,
              name: editDraft.name.trim(),
              year: editDraft.year.trim() || '—',
              sub: editDraft.sub.trim() || '—',
              amp: editDraft.amp.trim() || '—',
              powerBank: editDraft.powerBank.trim() || '—',
              spl: editDraft.spl.trim() || '—',
              notes: editDraft.notes.trim() || '—',
            }
          : item
      )
    );
    setEditingId(null);
    setEditDraft(null);
  };

  const deleteCar = (car: CarSetup) => {
    Alert.alert(
      'Fahrzeug löschen',
      `Willst du „${car.name}“ wirklich entfernen?`,
      [
        { text: t.cancel, style: 'cancel' },
        {
          text: t.deleteCar,
          style: 'destructive',
          onPress: () => {
            setCars((prev) => prev.filter((item) => item.id !== car.id));
            if (editingId === car.id) {
              setEditingId(null);
              setEditDraft(null);
            }
          },
        },
      ]
    );
  };

  const addCar = () => {
    if (!newName.trim()) return;
    const id = `${Date.now()}`;
    const entry: CarSetup = {
      id,
      name: newName.trim(),
      year: newYear.trim() || '—',
      sub: newSub.trim() || '—',
      amp: newAmp.trim() || '—',
      powerBank: newPower.trim() || '—',
      spl: newSpl.trim() || '—',
      notes: newNotes.trim() || '—',
    };
    setCars((prev) => [entry, ...prev]);
    setExpandedIds((prev) => ({ ...prev, [id]: true }));
    setNewName('');
    setNewYear('');
    setNewSub('');
    setNewAmp('');
    setNewPower('');
    setNewSpl('');
    setNewNotes('');
    setShowAddCar(false);
  };

  const HELP_TEXTS: Record<string, string> = {
    watts: 'Dauerleistung der Endstufe in Watt RMS (steht im Datenblatt).',
    voltage: 'Spannung an der Endstufe unter Last (z. B. 13,8 V bei LTO/Lichtmaschine).',
    ohm: 'Angeschlossene Gesamtimpedanz des Subwoofers (z. B. 1, 2 oder 4 Ohm).',
    boxL: 'Außenlänge der Kiste in cm (ohne Abzug der Plattenstärke).',
    boxW: 'Außentiefe der Kiste in cm (ohne Abzug der Plattenstärke).',
    boxH: 'Außenhöhe der Kiste in cm (ohne Abzug der Plattenstärke).',
    wall: 'Dicke der Holz-/MPX-Platte in mm (z. B. 18, 21 oder 24 mm).',
    port: 'Platz, den Port/Tunnel und Streben innen verdrängen (in Litern).',
    sub: 'Platz, den der Subwoofer-Korb/Magnet innen verdrängt (in Litern).',
  };

  const greetingText = userName.trim() ? t.helloWithName(userName.trim()) : t.helloNoName;
  const stepValues = maxHz > 500 ? [-100, -10, 10, 100] : [-5, -1, 1, 5];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.bg} />
      <ForgedCarbonBackground theme={theme} />

      <View style={styles.audioHidden}>
        <WebView
          ref={webViewRef}
          originWhitelist={['*']}
          source={{ html: AUDIO_HTML }}
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
        />
      </View>

      {/* Header */}
      <View
        style={[
          styles.header,
          { borderBottomColor: theme.border, backgroundColor: 'rgba(0,0,0,0.45)' },
        ]}
      >
        <View>
          <Text style={[styles.brand, { color: theme.text }]}>
            bass<Text style={{ color: theme.accent }}>werx</Text>
          </Text>
          <Text style={[styles.greeting, { color: theme.muted }]}>{greetingText}</Text>
        </View>

        <View style={styles.headerRight}>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: theme.cardElevated, borderColor: theme.border },
              isPlaying && { borderColor: theme.accent },
            ]}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: isPlaying ? theme.accent : theme.muted },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                { color: isPlaying ? theme.accent : theme.text },
              ]}
            >
              {isPlaying ? t.live(freq) : t.standby}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.gearBtn,
              { backgroundColor: theme.cardElevated, borderColor: theme.border },
            ]}
            onPress={() => setSettingsOpen(true)}
          >
            <Ionicons name="settings-outline" size={20} color={theme.accent} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* TAB 1: SINUS */}
        {activeTab === 'sinus' && (
          <View>
            <View
              style={[
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.border },
                isPlaying && { borderColor: theme.accent },
              ]}
            >
              <View style={styles.cardTopRow}>
                <Text style={[styles.cardLabel, { color: theme.muted }]}>{t.sinusTitle}</Text>
                <Text
                  style={[
                    styles.rangeTag,
                    { color: theme.accent, backgroundColor: 'rgba(255,255,255,0.06)' },
                  ]}
                >
                  {minHz}–{maxHz} Hz
                </Text>
              </View>

              <Text style={[styles.bigValue, { color: theme.text }]}>
                {freq}
                <Text style={[styles.unit, { color: theme.accent }]}> Hz</Text>
              </Text>

              <SineWavePreview
                freq={freq}
                active={isPlaying}
                danger={inDangerZone}
                dangerTitle={t.dangerTitle}
                theme={theme}
              />

              <Slider
                style={styles.sliderMain}
                minimumValue={minHz}
                maximumValue={maxHz}
                step={1}
                value={freq}
                minimumTrackTintColor={inDangerZone ? theme.stripeA : theme.accent}
                maximumTrackTintColor={theme.border}
                thumbTintColor={inDangerZone ? theme.stripeA : theme.accent}
                onValueChange={(val) => updateAudio(val, volume, isPlaying)}
              />

              <View style={styles.stepRow}>
                {stepValues.map((delta) => (
                  <TouchableOpacity
                    key={delta}
                    style={[
                      styles.stepBtn,
                      { backgroundColor: theme.cardElevated, borderColor: theme.border },
                    ]}
                    onPress={() => updateAudio(freq + delta, volume, isPlaying)}
                  >
                    <Text style={[styles.stepBtnText, { color: theme.text }]}>
                      {delta > 0 ? `+${delta}` : `${delta}`} Hz
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.volHeader}>
                <Text style={[styles.cardLabel, { color: theme.muted }]}>{t.outputLevel}</Text>
                <Text style={[styles.volValue, { color: theme.accent }]}>
                  {Math.round(volume * 100)}%
                </Text>
              </View>
              <Slider
                style={styles.sliderVol}
                minimumValue={0.05}
                maximumValue={1}
                step={0.01}
                value={volume}
                minimumTrackTintColor={theme.accent}
                maximumTrackTintColor={theme.border}
                thumbTintColor={theme.accent}
                onValueChange={handleVolume}
              />

              <TouchableOpacity
                style={[
                  styles.playBtn,
                  { backgroundColor: isPlaying ? theme.cardElevated : theme.accent },
                  isPlaying && { borderWidth: 1.5, borderColor: theme.accent },
                ]}
                onPress={togglePlay}
              >
                <Ionicons
                  name={isPlaying ? 'stop' : 'play'}
                  size={19}
                  color={isPlaying ? theme.accent : theme.accentText}
                />
                <Text
                  style={[
                    styles.playBtnText,
                    { color: isPlaying ? theme.accent : theme.accentText },
                  ]}
                >
                  {isPlaying ? t.stopTone : t.startTone}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.cardLabel, { color: theme.muted }]}>{t.quickSelect}</Text>
              <View style={styles.presetGrid}>
                {FREQ_PRESETS.filter((p) => p >= minHz && p <= maxHz).map((p) => {
                  const selected = freq === p;
                  return (
                    <TouchableOpacity
                      key={p}
                      style={[
                        styles.presetChip,
                        { backgroundColor: theme.cardElevated, borderColor: theme.border },
                        selected && { backgroundColor: theme.accent, borderColor: theme.accent },
                      ]}
                      onPress={() => updateAudio(p, volume, isPlaying)}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          { color: selected ? theme.accentText : theme.text },
                        ]}
                      >
                        {p} Hz
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {/* TAB 2: RECHNER */}
        {activeTab === 'calc' && (
          <View>
            <View
              style={[
                styles.modeSwitch,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.modeBtn,
                  calcMode === 'power' && { backgroundColor: theme.accent },
                ]}
                onPress={() => {
                  setCalcMode('power');
                  setActiveHelp(null);
                }}
              >
                <Text
                  style={[
                    styles.modeBtnText,
                    { color: calcMode === 'power' ? theme.accentText : theme.text },
                  ]}
                >
                  {t.calcPower}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modeBtn,
                  calcMode === 'box' && { backgroundColor: theme.accent },
                ]}
                onPress={() => {
                  setCalcMode('box');
                  setActiveHelp(null);
                }}
              >
                <Text
                  style={[
                    styles.modeBtnText,
                    { color: calcMode === 'box' ? theme.accentText : theme.text },
                  ]}
                >
                  {t.calcBox}
                </Text>
              </TouchableOpacity>
            </View>

            {activeHelp && (
              <View
                style={[
                  styles.helpBox,
                  { borderColor: theme.accent, backgroundColor: theme.cardElevated },
                ]}
              >
                <Text style={[styles.helpBoxText, { color: theme.text }]}>
                  {HELP_TEXTS[activeHelp]}
                </Text>
              </View>
            )}

            {calcMode === 'power' ? (
              <View>
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <FieldLabelWithHelp
                    label="Leistung (Watt RMS)"
                    helpKey="watts"
                    activeHelp={activeHelp}
                    onToggleHelp={toggleHelp}
                    theme={theme}
                  />
                  <TextInput
                    style={[
                      styles.input,
                      { color: theme.text, borderColor: theme.border, backgroundColor: 'rgba(0,0,0,0.35)' },
                    ]}
                    keyboardType="numeric"
                    value={watts}
                    onChangeText={setWatts}
                  />

                  <FieldLabelWithHelp
                    label="Bordspannung (Volt)"
                    helpKey="voltage"
                    activeHelp={activeHelp}
                    onToggleHelp={toggleHelp}
                    theme={theme}
                  />
                  <TextInput
                    style={[
                      styles.input,
                      { color: theme.text, borderColor: theme.border, backgroundColor: 'rgba(0,0,0,0.35)' },
                    ]}
                    keyboardType="decimal-pad"
                    value={voltage}
                    onChangeText={setVoltage}
                  />

                  <FieldLabelWithHelp
                    label="Impedanz (Ohm)"
                    helpKey="ohm"
                    activeHelp={activeHelp}
                    onToggleHelp={toggleHelp}
                    theme={theme}
                  />
                  <TextInput
                    style={[
                      styles.input,
                      { color: theme.text, borderColor: theme.border, backgroundColor: 'rgba(0,0,0,0.35)' },
                    ]}
                    keyboardType="decimal-pad"
                    value={ohm}
                    onChangeText={setOhm}
                  />
                </View>

                <View style={styles.resultRow}>
                  <View
                    style={[
                      styles.card,
                      styles.resultCard,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.cardLabel, { color: theme.muted }]}>Strombedarf</Text>
                    <Text style={[styles.resultValue, { color: theme.accent }]}>
                      {amps.toFixed(0)} A
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.card,
                      styles.resultCard,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.cardLabel, { color: theme.muted }]}>Gain-Ziel (AC)</Text>
                    <Text style={[styles.resultValue, { color: theme.accent }]}>
                      {targetVolt.toFixed(1)} V
                    </Text>
                  </View>
                </View>

                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <Text style={[styles.cardLabel, { color: theme.muted }]}>
                    Grobe Absicherung (Richtwert)
                  </Text>
                  <Text style={[styles.helperText, { color: theme.muted }]}>
                    Ca. {fuseRec} A Sicherung (1,25× Faktor). Immer nach Kabellänge, Herstellervorgabe
                    und Clipping-Messung prüfen.
                  </Text>
                </View>
              </View>
            ) : (
              <View>
                <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                  <View style={styles.grid2}>
                    <View style={{ flex: 1 }}>
                      <FieldLabelWithHelp
                        label="Länge (cm)"
                        helpKey="boxL"
                        activeHelp={activeHelp}
                        onToggleHelp={toggleHelp}
                        theme={theme}
                      />
                      <TextInput
                        style={[
                          styles.input,
                          { color: theme.text, borderColor: theme.border, backgroundColor: 'rgba(0,0,0,0.35)' },
                        ]}
                        keyboardType="decimal-pad"
                        value={boxLengthCm}
                        onChangeText={setBoxLengthCm}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <FieldLabelWithHelp
                        label="Tiefe (cm)"
                        helpKey="boxW"
                        activeHelp={activeHelp}
                        onToggleHelp={toggleHelp}
                        theme={theme}
                      />
                      <TextInput
                        style={[
                          styles.input,
                          { color: theme.text, borderColor: theme.border, backgroundColor: 'rgba(0,0,0,0.35)' },
                        ]}
                        keyboardType="decimal-pad"
                        value={boxWidthCm}
                        onChangeText={setBoxWidthCm}
                      />
                    </View>
                  </View>

                  <View style={styles.grid2}>
                    <View style={{ flex: 1 }}>
                      <FieldLabelWithHelp
                        label="Höhe (cm)"
                        helpKey="boxH"
                        activeHelp={activeHelp}
                        onToggleHelp={toggleHelp}
                        theme={theme}
                      />
                      <TextInput
                        style={[
                          styles.input,
                          { color: theme.text, borderColor: theme.border, backgroundColor: 'rgba(0,0,0,0.35)' },
                        ]}
                        keyboardType="decimal-pad"
                        value={boxHeightCm}
                        onChangeText={setBoxHeightCm}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <FieldLabelWithHelp
                        label="Platte (mm)"
                        helpKey="wall"
                        activeHelp={activeHelp}
                        onToggleHelp={toggleHelp}
                        theme={theme}
                      />
                      <TextInput
                        style={[
                          styles.input,
                          { color: theme.text, borderColor: theme.border, backgroundColor: 'rgba(0,0,0,0.35)' },
                        ]}
                        keyboardType="decimal-pad"
                        value={wallMm}
                        onChangeText={setWallMm}
                      />
                    </View>
                  </View>

                  <View style={styles.grid2}>
                    <View style={{ flex: 1 }}>
                      <FieldLabelWithHelp
                        label="Port (L)"
                        helpKey="port"
                        activeHelp={activeHelp}
                        onToggleHelp={toggleHelp}
                        theme={theme}
                      />
                      <TextInput
                        style={[
                          styles.input,
                          { color: theme.text, borderColor: theme.border, backgroundColor: 'rgba(0,0,0,0.35)' },
                        ]}
                        keyboardType="decimal-pad"
                        value={portDispL}
                        onChangeText={setPortDispL}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <FieldLabelWithHelp
                        label="Chassis (L)"
                        helpKey="sub"
                        activeHelp={activeHelp}
                        onToggleHelp={toggleHelp}
                        theme={theme}
                      />
                      <TextInput
                        style={[
                          styles.input,
                          { color: theme.text, borderColor: theme.border, backgroundColor: 'rgba(0,0,0,0.35)' },
                        ]}
                        keyboardType="decimal-pad"
                        value={subDispL}
                        onChangeText={setSubDispL}
                      />
                    </View>
                  </View>
                </View>

                <View style={styles.resultRow}>
                  <View
                    style={[
                      styles.card,
                      styles.resultCard,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.cardLabel, { color: theme.muted }]}>Brutto innen</Text>
                    <Text style={[styles.resultValue, { color: theme.accent }]}>
                      {grossLiters.toFixed(1)} L
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.card,
                      styles.resultCard,
                      { backgroundColor: theme.card, borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.cardLabel, { color: theme.muted }]}>Netto geschätzt</Text>
                    <Text style={[styles.resultValue, { color: theme.accent }]}>
                      {netLiters.toFixed(1)} L
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.card,
                    { backgroundColor: theme.card, borderColor: theme.accent },
                  ]}
                >
                  <Text style={[styles.warnTitle, { color: theme.accent }]}>
                    Spulenschutz-Hinweis
                  </Text>
                  <Text style={[styles.helperText, { color: theme.muted }]}>
                    Nur das Innenvolumen wird berechnet – kein Ersatz für Subsonic-Filter,
                    Port-Tuning, Clipping-Check oder TSP-Simulation.
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* TAB 3: SETUP */}
        {activeTab === 'setup' && (
          <View>
            <TouchableOpacity
              style={[styles.addBtn, { backgroundColor: theme.accent }]}
              onPress={() => setShowAddCar((v) => !v)}
            >
              <Ionicons
                name={showAddCar ? 'close-circle-outline' : 'add-circle-outline'}
                size={20}
                color={theme.accentText}
              />
              <Text style={[styles.addBtnText, { color: theme.accentText }]}>
                {showAddCar ? t.closeForm : t.addCar}
              </Text>
            </TouchableOpacity>

            {showAddCar && (
              <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.inputLabel, { color: theme.text }]}>Modell / Name *</Text>
                <TextInput
                  style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                  placeholder="z. B. VW Golf 4 R32"
                  placeholderTextColor={theme.muted}
                  value={newName}
                  onChangeText={setNewName}
                />

                <View style={styles.grid2}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.inputLabel, { color: theme.text }]}>Baujahr</Text>
                    <TextInput
                      style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                      placeholder="2003"
                      placeholderTextColor={theme.muted}
                      value={newYear}
                      onChangeText={setNewYear}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.inputLabel, { color: theme.text }]}>Peak SPL</Text>
                    <TextInput
                      style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                      placeholder="147.0 dB"
                      placeholderTextColor={theme.muted}
                      value={newSpl}
                      onChangeText={setNewSpl}
                    />
                  </View>
                </View>

                <Text style={[styles.inputLabel, { color: theme.text }]}>Subwoofer</Text>
                <TextInput
                  style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                  placeholder="GZNW 15Xmax"
                  placeholderTextColor={theme.muted}
                  value={newSub}
                  onChangeText={setNewSub}
                />

                <Text style={[styles.inputLabel, { color: theme.text }]}>Endstufe</Text>
                <TextInput
                  style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                  placeholder="GZCA 13000.M1"
                  placeholderTextColor={theme.muted}
                  value={newAmp}
                  onChangeText={setNewAmp}
                />

                <Text style={[styles.inputLabel, { color: theme.text }]}>Strombank</Text>
                <TextInput
                  style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                  placeholder="18x Yinlong LTO"
                  placeholderTextColor={theme.muted}
                  value={newPower}
                  onChangeText={setNewPower}
                />

                <Text style={[styles.inputLabel, { color: theme.text }]}>Notizen</Text>
                <TextInput
                  style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                  placeholder="Kabel, Dämmung..."
                  placeholderTextColor={theme.muted}
                  value={newNotes}
                  onChangeText={setNewNotes}
                />

                <TouchableOpacity
                  style={[styles.playBtn, { backgroundColor: theme.accent }]}
                  onPress={addCar}
                >
                  <Text style={[styles.playBtnText, { color: theme.accentText }]}>{t.save}</Text>
                </TouchableOpacity>
              </View>
            )}

            {cars.map((car) => {
              const isOpen = !!expandedIds[car.id];
              const isEditing = editingId === car.id && editDraft !== null;

              return (
                <View
                  key={car.id}
                  style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
                >
                  <TouchableOpacity
                    style={styles.carHeader}
                    onPress={() => toggleCar(car.id)}
                    activeOpacity={0.75}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.carTitle, { color: theme.text }]}>{car.name}</Text>
                      <Text style={[styles.carMeta, { color: theme.muted }]}>
                        {car.year} · {car.spl}
                      </Text>
                    </View>
                    <Ionicons
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color={theme.accent}
                    />
                  </TouchableOpacity>

                  {isOpen && !isEditing && (
                    <View style={[styles.carBody, { borderTopColor: theme.border }]}>
                      <View style={[styles.specRow, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.specKey, { color: theme.muted }]}>Subwoofer</Text>
                        <Text style={[styles.specVal, { color: theme.text }]}>{car.sub}</Text>
                      </View>
                      <View style={[styles.specRow, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.specKey, { color: theme.muted }]}>Endstufe</Text>
                        <Text style={[styles.specVal, { color: theme.text }]}>{car.amp}</Text>
                      </View>
                      <View style={[styles.specRow, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.specKey, { color: theme.muted }]}>Strombank</Text>
                        <Text style={[styles.specVal, { color: theme.text }]}>{car.powerBank}</Text>
                      </View>
                      <View style={[styles.specRow, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.specKey, { color: theme.muted }]}>Details</Text>
                        <Text style={[styles.specVal, { color: theme.text }]}>{car.notes}</Text>
                      </View>

                      <View style={styles.carActionRow}>
                        <TouchableOpacity
                          style={[
                            styles.editBtn,
                            { flex: 1, backgroundColor: theme.cardElevated, borderColor: theme.accent },
                          ]}
                          onPress={() => startEditCar(car)}
                        >
                          <Ionicons name="create-outline" size={16} color={theme.accent} />
                          <Text style={[styles.editBtnText, { color: theme.accent }]}>
                            {t.editData}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.deleteBtn,
                            {
                              backgroundColor: 'rgba(255, 59, 48, 0.12)',
                              borderColor: 'rgba(255, 59, 48, 0.5)',
                            },
                          ]}
                          onPress={() => deleteCar(car)}
                        >
                          <Ionicons name="trash-outline" size={16} color="#FF5B52" />
                          <Text style={styles.deleteBtnText}>{t.deleteCar}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {isOpen && isEditing && editDraft && (
                    <View style={[styles.carBody, { borderTopColor: theme.border }]}>
                      <Text style={[styles.inputLabel, { color: theme.text }]}>Modell</Text>
                      <TextInput
                        style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                        value={editDraft.name}
                        onChangeText={(txt) => setEditDraft({ ...editDraft, name: txt })}
                      />
                      <View style={styles.grid2}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.inputLabel, { color: theme.text }]}>Baujahr</Text>
                          <TextInput
                            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                            value={editDraft.year}
                            onChangeText={(txt) => setEditDraft({ ...editDraft, year: txt })}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.inputLabel, { color: theme.text }]}>Peak SPL</Text>
                          <TextInput
                            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                            value={editDraft.spl}
                            onChangeText={(txt) => setEditDraft({ ...editDraft, spl: txt })}
                          />
                        </View>
                      </View>
                      <Text style={[styles.inputLabel, { color: theme.text }]}>Subwoofer</Text>
                      <TextInput
                        style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                        value={editDraft.sub}
                        onChangeText={(txt) => setEditDraft({ ...editDraft, sub: txt })}
                      />
                      <Text style={[styles.inputLabel, { color: theme.text }]}>Endstufe</Text>
                      <TextInput
                        style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                        value={editDraft.amp}
                        onChangeText={(txt) => setEditDraft({ ...editDraft, amp: txt })}
                      />
                      <Text style={[styles.inputLabel, { color: theme.text }]}>Strombank</Text>
                      <TextInput
                        style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                        value={editDraft.powerBank}
                        onChangeText={(txt) => setEditDraft({ ...editDraft, powerBank: txt })}
                      />
                      <Text style={[styles.inputLabel, { color: theme.text }]}>Details</Text>
                      <TextInput
                        style={[styles.input, { color: theme.text, borderColor: theme.border }]}
                        value={editDraft.notes}
                        onChangeText={(txt) => setEditDraft({ ...editDraft, notes: txt })}
                      />

                      <View style={styles.editActions}>
                        <TouchableOpacity
                          style={[
                            styles.cancelBtn,
                            { backgroundColor: theme.cardElevated, borderColor: theme.border },
                          ]}
                          onPress={cancelEditCar}
                        >
                          <Text style={[styles.cancelBtnText, { color: theme.text }]}>
                            {t.cancel}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.saveBtn, { backgroundColor: theme.accent }]}
                          onPress={saveEditCar}
                        >
                          <Text style={[styles.saveBtnText, { color: theme.accentText }]}>
                            {t.save}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* TAB 4: PRO */}
        {activeTab === 'pro' && (
          <View>
            <View
              style={[
                styles.card,
                styles.proHeroCard,
                { backgroundColor: theme.card, borderColor: theme.accent },
              ]}
            >
              <View style={[styles.proPill, { backgroundColor: 'rgba(255,255,255,0.08)' }]}>
                <Ionicons name="shield-checkmark" size={13} color={theme.accent} />
                <Text style={[styles.proPillText, { color: theme.accent }]}>{t.proBadge}</Text>
              </View>

              <View
                style={[
                  styles.trophyBadge,
                  { backgroundColor: theme.cardElevated, borderColor: theme.accent },
                ]}
              >
                <Ionicons name="trophy" size={30} color={theme.accent} />
              </View>

              <Text style={[styles.proTitle, { color: theme.text }]}>{t.proTitle}</Text>
              <Text style={[styles.proSubtitle, { color: theme.accent }]}>{t.proSubtitle}</Text>
            </View>

            <View
              style={[
                styles.card,
                {
                  backgroundColor: 'rgba(255, 59, 48, 0.08)',
                  borderColor: 'rgba(255, 59, 48, 0.45)',
                },
              ]}
            >
              <View style={styles.riskHeader}>
                <Ionicons name="warning" size={18} color="#FF3B30" />
                <Text style={styles.riskTitle}>{t.proRiskTitle}</Text>
              </View>
              <Text style={[styles.helperText, { color: theme.text }]}>{t.proRiskDesc}</Text>
            </View>

            <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Text style={[styles.cardLabel, { color: theme.accent, marginBottom: 10 }]}>
                {t.proFeaturesTitle}
              </Text>
              {t.proFeatures.map((feat, idx) => (
                <View key={idx} style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={18} color={theme.accent} />
                  <Text style={[styles.featureText, { color: theme.text }]}>{feat}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.border },
                selectedPlan === 'standard' && { borderColor: theme.accent, borderWidth: 1.5 },
              ]}
              onPress={() => {
                setSelectedPlan('standard');
                setPreviewNotice(null);
              }}
              activeOpacity={0.85}
            >
              <View style={styles.planTop}>
                <Text style={[styles.planName, { color: theme.text }]}>{t.proNoTx}</Text>
                <Text style={[styles.planPrice, { color: theme.accent }]}>
                  4,99 € {t.proPerMonth}
                </Text>
              </View>
              <Text style={[styles.planMeta, { color: theme.muted }]}>{t.proNoTxMeta}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.border },
                selectedPlan === 'bundle' && { borderColor: theme.accent, borderWidth: 1.5 },
              ]}
              onPress={() => {
                setSelectedPlan('bundle');
                setPreviewNotice(null);
              }}
              activeOpacity={0.85}
            >
              <View style={[styles.popularTag, { backgroundColor: theme.accent }]}>
                <Text style={[styles.popularTagText, { color: theme.accentText }]}>
                  {t.proPopular}
                </Text>
              </View>
              <View style={styles.planTop}>
                <Text style={[styles.planName, { color: theme.text }]}>{t.proWithTx}</Text>
                <Text style={[styles.planPrice, { color: theme.accent }]}>
                  9,99 € {t.proPerMonth}
                </Text>
              </View>
              <Text style={[styles.planMeta, { color: theme.muted }]}>{t.proWithTxMeta}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.disabledCta,
                { backgroundColor: theme.cardElevated, borderColor: theme.border },
              ]}
              onPress={() => setPreviewNotice(t.proLocked)}
            >
              <Ionicons name="lock-closed" size={17} color={theme.muted} />
              <Text style={[styles.disabledCtaText, { color: theme.muted }]}>{t.proLocked}</Text>
            </TouchableOpacity>

            {previewNotice && (
              <View style={[styles.noticeBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <Text style={[styles.noticeText, { color: theme.text }]}>{previewNotice}</Text>
              </View>
            )}

            {/* Instagram Support ganz unten */}
            <View
              style={[
                styles.card,
                { backgroundColor: theme.card, borderColor: theme.border, marginTop: 12 },
              ]}
            >
              <Text style={[styles.helperText, { color: theme.text, marginTop: 0 }]}>
                {t.instaSupportText}
              </Text>
              <TouchableOpacity
                style={[styles.instaBtn, { backgroundColor: theme.accent }]}
                onPress={openInstagramSupport}
                activeOpacity={0.85}
              >
                <Ionicons name="logo-instagram" size={19} color={theme.accentText} />
                <Text style={[styles.instaBtnText, { color: theme.accentText }]}>
                  {t.instaSupportCta}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Tab Bar + Credit */}
      <View
        style={[
          styles.bottomShell,
          { backgroundColor: 'rgba(0,0,0,0.68)', borderTopColor: theme.border },
        ]}
      >
        <View style={styles.tabBar}>
          {[
            { key: 'sinus', label: t.tabs.sinus, icon: 'pulse' },
            { key: 'calc', label: t.tabs.calc, icon: 'calculator' },
            { key: 'setup', label: t.tabs.setup, icon: 'car-sport' },
            { key: 'pro', label: t.tabs.pro, icon: 'trophy' },
          ].map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.tabItem,
                  active && { backgroundColor: 'rgba(255,255,255,0.08)' },
                ]}
                onPress={() => setActiveTab(tab.key as TabKey)}
              >
                <Ionicons
                  name={tab.icon as any}
                  size={20}
                  color={active ? theme.accent : theme.muted}
                />
                <Text
                  style={[
                    styles.tabLabel,
                    { color: active ? theme.accent : theme.muted },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={[styles.creditText, { color: theme.accent, opacity: 0.55 }]}>
          made by pxnkmxn
        </Text>
      </View>

      {/* EINSTELLUNGEN MODAL */}
      <Modal
        visible={settingsOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setSettingsOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: theme.bg, borderColor: theme.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>{t.settings}</Text>
              <TouchableOpacity onPress={() => setSettingsOpen(false)}>
                <Ionicons name="close" size={24} color={theme.accent} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.inputLabel, { color: theme.text }]}>{t.settingsName}</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.text,
                    borderColor: theme.border,
                    backgroundColor: theme.cardElevated,
                  },
                ]}
                placeholder={t.settingsNamePlaceholder}
                placeholderTextColor={theme.muted}
                value={userName}
                onChangeText={setUserName}
              />

              <Text style={[styles.inputLabel, { color: theme.text }]}>{t.settingsLang}</Text>
              <View style={styles.chipRow}>
                {[
                  { key: 'de', label: 'Deutsch' },
                  { key: 'en', label: 'English' },
                  { key: 'ru', label: 'Русский' },
                ].map((item) => {
                  const active = lang === item.key;
                  return (
                    <TouchableOpacity
                      key={item.key}
                      style={[
                        styles.optionChip,
                        { backgroundColor: theme.cardElevated, borderColor: theme.border },
                        active && { backgroundColor: theme.accent, borderColor: theme.accent },
                      ]}
                      onPress={() => setLang(item.key as LangKey)}
                    >
                      <Text
                        style={[
                          styles.optionChipText,
                          { color: active ? theme.accentText : theme.text },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.inputLabel, { color: theme.text }]}>{t.settingsTheme}</Text>
              <View style={styles.themeGrid}>
                {(Object.values(THEMES) as ThemePalette[]).map((p) => {
                  const active = themeKey === p.key;
                  return (
                    <TouchableOpacity
                      key={p.key}
                      style={[
                        styles.themeCard,
                        {
                          backgroundColor: p.cardElevated,
                          borderColor: active ? p.accent : p.border,
                        },
                      ]}
                      onPress={() => setThemeKey(p.key)}
                    >
                      <View style={[styles.themeDot, { backgroundColor: p.accent }]} />
                      <Text style={[styles.themeName, { color: p.text }]}>{p.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.inputLabel, { color: theme.text }]}>{t.settingsFreqRange}</Text>
              <View style={styles.grid2}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.smallLabel, { color: theme.muted }]}>{t.settingsMinHz}</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        color: theme.text,
                        borderColor: theme.border,
                        backgroundColor: theme.cardElevated,
                      },
                    ]}
                    keyboardType="numeric"
                    value={minHzInput}
                    onChangeText={setMinHzInput}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.smallLabel, { color: theme.muted }]}>{t.settingsMaxHz}</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        color: theme.text,
                        borderColor: theme.border,
                        backgroundColor: theme.cardElevated,
                      },
                    ]}
                    keyboardType="numeric"
                    value={maxHzInput}
                    onChangeText={setMaxHzInput}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[styles.playBtn, { backgroundColor: theme.accent, marginTop: 18 }]}
                onPress={() => {
                  applyFreqRange();
                  setSettingsOpen(false);
                }}
              >
                <Text style={[styles.playBtnText, { color: theme.accentText }]}>
                  {t.settingsApply} & {t.settingsClose}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  audioHidden: { height: 0, width: 0, opacity: 0 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brand: { fontSize: 22, fontWeight: '700', letterSpacing: 0.4 },
  greeting: { fontSize: 12, fontWeight: '500', marginTop: 1 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 11, fontWeight: '600', fontVariant: ['tabular-nums'] },
  gearBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: { padding: 16, paddingBottom: 24 },
  card: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
  },
  warnTitle: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLabel: { fontSize: 12, fontWeight: '600' },
  rangeTag: {
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  bigValue: {
    fontSize: 52,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  unit: { fontSize: 20, fontWeight: '600' },
  waveBox: {
    marginTop: 10,
    borderRadius: 14,
    overflow: 'hidden',
  },
  waveInner: {
    paddingVertical: 4,
    position: 'relative',
  },
  tapeStrip: { height: 10, overflow: 'hidden', width: '100%' },
  tapeTrack: { flexDirection: 'row', width: 900, height: 10 },
  stripeBlock: { width: 24, height: 16, transform: [{ skewX: '-28deg' }] },
  dangerBadge: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F5D000',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  dangerBadgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  sliderMain: { width: '100%', height: 42, marginTop: 10 },
  sliderVol: { width: '100%', height: 36 },
  stepRow: { flexDirection: 'row', gap: 8, marginTop: 6, marginBottom: 16 },
  stepBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
    borderWidth: 1,
  },
  stepBtnText: { fontWeight: '600', fontSize: 13, fontVariant: ['tabular-nums'] },
  volHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  volValue: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  playBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 13,
    marginTop: 14,
  },
  playBtnText: { fontWeight: '700', fontSize: 15 },
  presetGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  presetChip: {
    width: '23%',
    paddingVertical: 11,
    borderRadius: 11,
    alignItems: 'center',
    borderWidth: 1,
  },
  presetChipText: { fontWeight: '600', fontSize: 13, fontVariant: ['tabular-nums'] },
  modeSwitch: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    gap: 6,
  },
  modeBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  modeBtnText: { fontSize: 13, fontWeight: '600' },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 6,
  },
  inputLabel: { fontSize: 12, fontWeight: '600', marginTop: 10, marginBottom: 6 },
  smallLabel: { fontSize: 11, fontWeight: '500', marginBottom: 4 },
  helpBtn: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpBtnText: { fontSize: 11, fontWeight: '700' },
  helpBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  helpBoxText: { fontSize: 13, lineHeight: 18 },
  grid2: { flexDirection: 'row', gap: 10 },
  input: {
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  resultRow: { flexDirection: 'row', gap: 12 },
  resultCard: { flex: 1, marginBottom: 12 },
  resultValue: { fontSize: 26, fontWeight: '700', marginTop: 6, fontVariant: ['tabular-nums'] },
  helperText: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 13,
    marginBottom: 12,
  },
  addBtnText: { fontSize: 14, fontWeight: '700' },
  carHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  carTitle: { fontSize: 16, fontWeight: '700' },
  carMeta: { fontSize: 12, marginTop: 2, fontVariant: ['tabular-nums'] },
  carBody: { marginTop: 12, borderTopWidth: 1, paddingTop: 4 },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  specKey: { fontSize: 13, fontWeight: '500' },
  specVal: { fontSize: 13, fontWeight: '600', textAlign: 'right', flex: 1 },
  carActionRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  editBtnText: { fontSize: 13, fontWeight: '600' },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  deleteBtnText: { color: '#FF5B52', fontSize: 13, fontWeight: '600' },
  editActions: { flexDirection: 'row', gap: 10, marginTop: 14 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 11,
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelBtnText: { fontSize: 14, fontWeight: '600' },
  saveBtn: { flex: 1, paddingVertical: 12, borderRadius: 11, alignItems: 'center' },
  saveBtnText: { fontSize: 14, fontWeight: '700' },
  proHeroCard: { alignItems: 'center' },
  proPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
  },
  proPillText: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  trophyBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  proTitle: { fontSize: 24, fontWeight: '800' },
  proSubtitle: { fontSize: 13, fontWeight: '600', marginTop: 4, textAlign: 'center' },
  riskHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  riskTitle: { color: '#FF5B52', fontSize: 14, fontWeight: '700', flex: 1 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  featureText: { fontSize: 13, fontWeight: '500', flex: 1 },
  popularTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8,
  },
  popularTagText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  planTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  planName: { fontSize: 15, fontWeight: '700', flex: 1 },
  planPrice: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  planMeta: { fontSize: 12, marginTop: 6 },
  disabledCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    paddingVertical: 14,
    borderRadius: 13,
    marginTop: 4,
  },
  disabledCtaText: { fontSize: 14, fontWeight: '600' },
  noticeBox: { marginTop: 10, padding: 12, borderRadius: 12, borderWidth: 1 },
  noticeText: { fontSize: 12, textAlign: 'center' },
  instaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 13,
    marginTop: 12,
  },
  instaBtnText: { fontSize: 14, fontWeight: '700' },
  bottomShell: { borderTopWidth: 1, paddingBottom: 6 },
  tabBar: { flexDirection: 'row', paddingHorizontal: 8, paddingTop: 8, paddingBottom: 4, gap: 4 },
  tabItem: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 6, borderRadius: 12 },
  tabLabel: { fontSize: 11, fontWeight: '600' },
  creditText: { textAlign: 'center', fontSize: 11, fontWeight: '500', paddingTop: 2, paddingBottom: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    padding: 20,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  chipRow: { flexDirection: 'row', gap: 8 },
  optionChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
  },
  optionChipText: { fontSize: 13, fontWeight: '600' },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  themeCard: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  themeDot: { width: 16, height: 16, borderRadius: 8 },
  themeName: { fontSize: 13, fontWeight: '600' },
});