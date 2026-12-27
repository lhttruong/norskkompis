import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  Image,
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from 'react-native';

// 1. Backend configuration

const API_URL = 'http://192.168.10.198:8000/translate';

// 2. Data structures

type Vocabulary = {
    word: string;
    root: string;
    english: string;
    vietnamese: string;
    explanation: string;
};

type Translation = {
    style: string;
    norwegian: string;
    english: string;
    vietnamese: string;
    vocabulary: Vocabulary[];
};

// 3. Translation card

function TranslationCard({ item }: { item: Translation }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={s.card}>
      <Text style={s.label}>
        {item.style}
      </Text>

      <Text style={s.norwegian}>
        {item.norwegian}
      </Text>

      <Text style={s.english}>
        {item.english}
      </Text>

      <Text style={s.secondary}>
        {item.vietnamese}
      </Text>

      {item.vocabulary.length > 0 && (
        <Pressable
          onPress={() => setExpanded(!expanded)}
        >
          <Text style={s.chip}>
            {expanded
              ? 'Hide vocabulary ▲'
              : `Vocabulary (${item.vocabulary.length}) ▼`}
          </Text>
        </Pressable>
      )}

      {expanded &&
        item.vocabulary.map((vocab, index) => (
          <View key={index} style={s.detail}>

            <Text style={s.norwegian}>
              {vocab.root}
            </Text>

            <Text style={s.english}>
              🇬🇧 {vocab.english}
            </Text>

            <Text style={s.english}>
              🇻🇳 {vocab.vietnamese}
            </Text>

            <Text style={s.secondary}>
              {vocab.explanation}
            </Text>

          </View>
        ))}
    </View>
  );
}

// 4. Main application

export default function App() {
  const [input, setInput] = useState('');
  const [pairingCode, setPairingCode] = useState('');

  const [translations, setTranslations] =
    useState<Translation[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 5. Translation function

  async function translate() {
    if (loading) return;

    if (!input.trim()) {
      setError('Please enter a sentence.');
      return;
    }

    if (pairingCode.trim().length !== 8) {
      setError('Please enter your 8-character pairing code.');
      return;
    }

    Keyboard.dismiss();

    setLoading(true);
    setError('');
    setTranslations([]);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          'X-Pair': pairingCode.trim().toLowerCase(),
        },

        body: JSON.stringify({
          text: input.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(
          typeof data.detail === 'string'
            ? data.detail
            : 'Translation failed.'
        );
        return;
      }

      setTranslations(data.translations);

    } catch (error) {
      setError(
        'Cannot connect to the server. Check your Wi-Fi and backend.'
      );

      console.log(error);

    } finally {
      setLoading(false);
    }
  }

  // 6. User interface

  return (
    <View style={s.screen}>
      <StatusBar style="dark" />

      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.content}
      >

        {/* Header */}

        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>
              NorskKompis
            </Text>

            <Text style={s.label}>
              BOKMÅL · B1 – B2
            </Text>
          </View>

          <Image
            source={require('./assets/sno.png')}
            style={s.fox}
            resizeMode="contain"
          />
        </View>

        {/* Pairing code */}

        <View style={s.card}>
          <Text style={s.label}>
            PAIRING CODE
          </Text>

          <TextInput
            value={pairingCode}
            onChangeText={setPairingCode}
            placeholder="Enter pairing code"
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            maxLength={8}
            style={s.english}
          />
        </View>

        {/* Translation input */}

        <View style={[s.card, s.row]}>

          <TextInput
            multiline
            value={input}
            onChangeText={(text) => {
              setInput(text);
              setTranslations([]);
              setError('');
            }}
            placeholder="Enter Vietnamese or English..."
            maxLength={600}
            editable={!loading}
            style={[s.english, s.input]}
          />

          {input.length > 0 && !loading && (
            <Pressable
              onPress={() => {
                setInput('');
                setTranslations([]);
                setError('');
              }}
            >
              <Text style={s.norwegian}>×</Text>
            </Pressable>
          )}

        </View>

        {/* Translate button */}

        <Pressable
          style={s.button}
          onPress={translate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={s.buttonText}>
              Translate
            </Text>
          )}
        </Pressable>

        {/* Error message */}

        {error !== '' && (
          <Text style={{ color: '#B3261E' }}>
            {error}
          </Text>
        )}

        {/* Translation results */}

        {translations.length > 0 && (
          <>
            <Text style={s.heading}>
              3 ways to say it
            </Text>

            {translations.map((item, index) => (
              <TranslationCard
                key={index}
                item={item}
              />
            ))}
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
