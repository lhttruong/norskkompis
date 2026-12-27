import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Image, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

// 1. Sample lessons. The Norwegian sentence is split around the study phrase.
type Translation = {
  sentence: [string, string, string];
  english: string;
  vietnamese: string;
  root: string;
  note: string;
};

const lessons: Translation[][] = [
  [
    {
      sentence: ['Jeg prøver å ', 'tilpasse meg', ' livet i Norge.'],
      english: 'I’m trying to adapt to life in Norway.',
      vietnamese: 'Tôi đang cố thích nghi với cuộc sống ở Na Uy.',
      root: 'å tilpasse seg',
      note: 'Thích nghi. Đại từ phản thân đổi theo chủ ngữ, ví dụ jeg tilpasser meg, du tilpasser deg.',
    },
    {
      sentence: ['Jeg prøver å ', 'venne meg til', ' livet i Norge.'],
      english: 'I’m trying to get used to life in Norway.',
      vietnamese: 'Tôi đang cố làm quen với cuộc sống ở Na Uy.',
      root: 'å venne seg til',
      note: 'Dần làm quen với điều gì. Khi theo sau là động từ, dùng til å, chẳng hạn venne seg til å bo alene.',
    },
    {
      sentence: ['Jeg forsøker å ', 'finne meg til rette', ' i Norge.'],
      english: 'I’m trying to settle into life in Norway.',
      vietnamese: 'Tôi đang cố hòa nhập ở Na Uy.',
      root: 'å finne seg til rette',
      note: 'Dần cảm thấy thoải mái ở nơi mới. Cụm này nhấn mạnh cảm giác hòa nhập.',
    },
  ],
  [
    {
      sentence: ['Jeg ', 'gleder meg til', ' å se deg igjen.'],
      english: 'I’m looking forward to seeing you again.',
      vietnamese: 'Mình rất mong được gặp lại bạn.',
      root: 'å glede seg til',
      note: 'Háo hức mong chờ. Với chủ ngữ jeg, dùng meg thay cho seg.',
    },
    {
      sentence: ['Jeg ', 'ser fram til', ' å se deg igjen.'],
      english: 'I look forward to seeing you again.',
      vietnamese: 'Tôi mong được gặp lại bạn.',
      root: 'å se fram til',
      note: 'Mong đợi. Cách nói này cũng phù hợp khi viết thư. Có thể viết frem thay cho fram.',
    },
    {
      sentence: ['Jeg ', 'kan nesten ikke vente', ' med å se deg igjen.'],
      english: 'I can hardly wait to see you again.',
      vietnamese: 'Mình nóng lòng muốn gặp lại bạn.',
      root: 'kan nesten ikke vente',
      note: 'Nóng lòng, gần như không thể chờ thêm. Cách nói này thể hiện sự háo hức mạnh hơn.',
    },
  ],
];

function normalize(value: string) {
  return value.trim().toLowerCase().replace(/’/g, "'").replace(/[.!]+$/, '');
}

// 2. Each card controls its own explanation.
function TranslationCard({ item }: { item: Translation }) {
  const [expanded, setExpanded] = useState(false);
  const [start, phrase, end] = item.sentence;
  return (
    <Pressable style={s.card} onPress={() => setExpanded(!expanded)}
      accessibilityRole="button" accessibilityState={{ expanded }}>
      <Text style={s.norwegian}>{start}<Text style={s.highlight}>{phrase}</Text>{end}</Text>
      <Text style={s.english}>{item.english}</Text>
      <Text style={s.secondary}>{item.vietnamese}</Text>
      {expanded && (
        <View style={s.detail}>
          <Text style={s.norwegian}>{item.root}</Text>
          <Text style={s.english}>{item.note}</Text>
        </View>
      )}
    </Pressable>
  );
}

// 3. Home keeps the input and the submitted result separate.
const samples = [lessons[0][0].vietnamese, lessons[1][0].english];
export default function App() {
  const [input, setInput] = useState(samples[0]);
  const [result, setResult] = useState<number | null>(0);

  function edit(value: string) {
    setInput(value);
    setResult(null);
  }

  function translate() {
    Keyboard.dismiss();
    const query = normalize(input);
    const index = lessons.findIndex(group => group.some(item =>
      [item.english, item.vietnamese].some(text => normalize(text) === query)
    ));
    setResult(index);
  }

  return (
    <View style={s.screen}>
      <StatusBar style="dark" />
      <ScrollView contentInsetAdjustmentBehavior="automatic" automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>NorskKompis</Text>
            <Text style={s.label}>BOKMÅL  ·  B1 – B2</Text>
          </View>
          <Image source={require('./assets/sno.png')} style={s.fox} resizeMode="contain" />
        </View>
        <View style={s.row}>
          <Text style={s.secondary}>Try a sample</Text>
          {samples.map((sample, i) => (
            <Pressable key={sample} onPress={() => edit(sample)}>
              <Text style={[s.chip, input === sample && s.selected]}>{i === 0 ? 'Việt' : 'English'}</Text>
            </Pressable>
          ))}
        </View>
        <View style={[s.card, s.row]}>
          <TextInput multiline style={[s.english, s.input]} value={input} onChangeText={edit}
            accessibilityLabel="Sentence" placeholder="Choose a sample above" />
          {!!input && <Pressable accessibilityLabel="Clear" hitSlop={10} onPress={() => edit('')}>
            <Text style={{ fontSize: 24, color: green }}>×</Text>
          </Pressable>}
        </View>
        <Pressable accessibilityRole="button" disabled={!input.trim()} onPress={translate}
          style={({ pressed }) => [s.button, {opacity: !input.trim() ? 0.45 : pressed ? 0.75 : 1}]}>
          <Text style={s.buttonText}>Translate</Text>
        </Pressable>
        {result === -1 && <Text style={s.secondary}>Demo mode · Choose Việt or English above, then tap Translate.</Text>}
        {result !== null && result >= 0 && (
          <>
            <Text style={s.heading}>3 ways to say it</Text>
            <Text style={s.secondary}>Tap a card to explore the highlighted phrase.</Text>
            {lessons[result].map(item => <TranslationCard key={item.root} item={item} />)}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const green = '#104930';
const serif = Platform.OS === 'ios' ? 'Georgia' : 'serif';
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF6EC' },
  content: { paddingHorizontal: 18, paddingTop: Platform.OS === 'ios' ? 10 : 45, paddingBottom: 50, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontFamily: serif, color: green, fontSize: 30, fontWeight: 'bold' },
  label: { fontSize: 12, color: '#98451E', fontWeight: '700', letterSpacing: 1.4, marginTop: 5 },
  fox: { width: 76, height: 76 },
  chip: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 16, backgroundColor: '#E4EFD9', color: green, fontWeight: '600' },
  selected: { color: 'white', backgroundColor: green },
  card: { padding: 15, backgroundColor: '#FFFDF8', borderColor: '#DDDCD0', borderWidth: 1, borderRadius: 17, gap: 5 },
  input: { flex: 1, minHeight: 54, maxHeight: 140, fontSize: 17 },
  button: { padding: 15, alignItems: 'center', backgroundColor: green, borderRadius: 15 },
  buttonText: { color: 'white', fontSize: 18, fontWeight: '600' },
  heading: { fontFamily: serif, color: green, fontSize: 26, fontWeight: 'bold', marginTop: 6 },
  norwegian: { color: green, fontWeight: 'bold', fontSize: 19, fontFamily: serif, lineHeight: 26 },
  highlight: { backgroundColor: '#DFEECF', textDecorationLine: 'underline' },
  english: { color: '#26352D', fontSize: 16, lineHeight: 22 },
  secondary: { color: '#526458', fontSize: 15, lineHeight: 21 },
  detail: { borderTopWidth: 1, borderColor: '#DDDCD0', marginTop: 7, paddingTop: 10, gap: 5 },
});
