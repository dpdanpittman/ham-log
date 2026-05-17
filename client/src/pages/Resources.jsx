import { useState } from 'react';
import { Link } from 'react-router-dom';

const SECTIONS = [
  { id: 'qcodes', label: 'Q-Codes' },
  { id: 'morse', label: 'Morse Code' },
  { id: 'rst', label: 'RST System' },
  { id: 'phonetic', label: 'Phonetic Alphabet' },
  { id: 'bands', label: 'Band Plan' },
  { id: 'prosigns', label: 'Prosigns & Abbreviations' },
  { id: 'links', label: 'Useful Links' },
];

export default function Resources() {
  const [activeSection, setActiveSection] = useState('qcodes');
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Ham Radio Resources</h2>
        <Link
          to="/guide"
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          ← Back to Getting Started Guide
        </Link>
      </div>

      {/* Section Tabs - Scrollable on mobile */}
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-2 min-w-max sm:flex-wrap">
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              onClick={() => {
                setActiveSection(section.id);
                setSearchTerm('');
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeSection === section.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {section.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search for Q-codes */}
      {activeSection === 'qcodes' && (
        <div>
          <input
            type="text"
            placeholder="Search Q-codes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-64 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      )}

      {/* Content */}
      <div className="bg-white rounded-lg shadow p-4 sm:p-6">
        {activeSection === 'qcodes' && <QCodes searchTerm={searchTerm} />}
        {activeSection === 'morse' && <MorseCode />}
        {activeSection === 'rst' && <RSTSystem />}
        {activeSection === 'phonetic' && <PhoneticAlphabet />}
        {activeSection === 'bands' && <BandPlan />}
        {activeSection === 'prosigns' && <Prosigns />}
        {activeSection === 'links' && <UsefulLinks />}
      </div>
    </div>
  );
}

function QCodes({ searchTerm }) {
  const qcodes = [
    { code: 'QRA', question: 'What is the name of your station?', answer: 'The name of my station is...' },
    { code: 'QRB', question: 'How far are you from my station?', answer: 'I am approximately ___ km from your station' },
    { code: 'QRG', question: 'What is my exact frequency?', answer: 'Your exact frequency is ___ kHz' },
    { code: 'QRH', question: 'Does my frequency vary?', answer: 'Your frequency varies' },
    { code: 'QRI', question: 'How is my tone?', answer: 'Your tone is: 1=Good, 2=Variable, 3=Bad' },
    { code: 'QRK', question: 'What is the readability of my signals?', answer: 'Readability is 1-5 (5 = perfectly readable)' },
    { code: 'QRL', question: 'Are you busy?', answer: 'I am busy / This frequency is in use' },
    { code: 'QRM', question: 'Are you being interfered with?', answer: 'I am experiencing interference (man-made)' },
    { code: 'QRN', question: 'Are you troubled by static?', answer: 'I am troubled by static/atmospheric noise' },
    { code: 'QRO', question: 'Shall I increase power?', answer: 'Increase power' },
    { code: 'QRP', question: 'Shall I decrease power?', answer: 'Decrease power / Low power operation (typically <5W)' },
    { code: 'QRQ', question: 'Shall I send faster?', answer: 'Send faster' },
    { code: 'QRS', question: 'Shall I send slower?', answer: 'Send slower' },
    { code: 'QRT', question: 'Shall I stop sending?', answer: 'Stop sending / Going off the air' },
    { code: 'QRU', question: 'Have you anything for me?', answer: 'I have nothing for you' },
    { code: 'QRV', question: 'Are you ready?', answer: 'I am ready' },
    { code: 'QRX', question: 'When will you call again?', answer: 'I will call again at ___ / Stand by' },
    { code: 'QRZ', question: 'Who is calling me?', answer: 'You are being called by ___' },
    { code: 'QSA', question: 'What is the strength of my signals?', answer: 'Signal strength is 1-5' },
    { code: 'QSB', question: 'Are my signals fading?', answer: 'Your signals are fading' },
    { code: 'QSD', question: 'Is my keying defective?', answer: 'Your keying is defective' },
    { code: 'QSK', question: 'Can you hear between your signals?', answer: 'Break-in CW operation' },
    { code: 'QSL', question: 'Can you acknowledge receipt?', answer: 'I acknowledge / QSL card (confirmation)' },
    { code: 'QSO', question: 'Can you communicate directly?', answer: 'A radio contact/conversation' },
    { code: 'QSP', question: 'Will you relay?', answer: 'I will relay' },
    { code: 'QST', question: '', answer: 'General call to all stations (bulletin)' },
    { code: 'QSX', question: 'Will you listen on ___?', answer: 'I am listening on ___' },
    { code: 'QSY', question: 'Shall I change frequency?', answer: 'Change to frequency ___' },
    { code: 'QTH', question: 'What is your location?', answer: 'My location is ___' },
    { code: 'QTR', question: 'What is the correct time?', answer: 'The correct time is ___' },
  ];

  const filtered = searchTerm
    ? qcodes.filter(
        (q) =>
          q.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          q.answer.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : qcodes;

  return (
    <div>
      <p className="text-gray-600 mb-4">
        Q-codes are three-letter abbreviations used in radio communication. They originated in maritime
        radio and are still widely used in amateur radio, especially for CW (Morse code) contacts.
      </p>
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-700 whitespace-nowrap">Code</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Question</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Statement/Meaning</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filtered.map((q) => (
              <tr key={q.code} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono font-bold text-blue-600 whitespace-nowrap">{q.code}</td>
                <td className="px-4 py-3 text-gray-600">{q.question || '-'}</td>
                <td className="px-4 py-3 text-gray-800">{q.answer}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && (
        <p className="text-center text-gray-500 py-8">No Q-codes found matching "{searchTerm}"</p>
      )}
    </div>
  );
}

function MorseCode() {
  const letters = [
    { char: 'A', morse: '.-' },
    { char: 'B', morse: '-...' },
    { char: 'C', morse: '-.-.' },
    { char: 'D', morse: '-..' },
    { char: 'E', morse: '.' },
    { char: 'F', morse: '..-.' },
    { char: 'G', morse: '--.' },
    { char: 'H', morse: '....' },
    { char: 'I', morse: '..' },
    { char: 'J', morse: '.---' },
    { char: 'K', morse: '-.-' },
    { char: 'L', morse: '.-..' },
    { char: 'M', morse: '--' },
    { char: 'N', morse: '-.' },
    { char: 'O', morse: '---' },
    { char: 'P', morse: '.--.' },
    { char: 'Q', morse: '--.-' },
    { char: 'R', morse: '.-.' },
    { char: 'S', morse: '...' },
    { char: 'T', morse: '-' },
    { char: 'U', morse: '..-' },
    { char: 'V', morse: '...-' },
    { char: 'W', morse: '.--' },
    { char: 'X', morse: '-..-' },
    { char: 'Y', morse: '-.--' },
    { char: 'Z', morse: '--..' },
  ];

  const numbers = [
    { char: '0', morse: '-----' },
    { char: '1', morse: '.----' },
    { char: '2', morse: '..---' },
    { char: '3', morse: '...--' },
    { char: '4', morse: '....-' },
    { char: '5', morse: '.....' },
    { char: '6', morse: '-....' },
    { char: '7', morse: '--...' },
    { char: '8', morse: '---..' },
    { char: '9', morse: '----.' },
  ];

  const punctuation = [
    { char: '.', morse: '.-.-.-', name: 'Period' },
    { char: ',', morse: '--..--', name: 'Comma' },
    { char: '?', morse: '..--..', name: 'Question' },
    { char: "'", morse: '.----.', name: 'Apostrophe' },
    { char: '!', morse: '-.-.--', name: 'Exclamation' },
    { char: '/', morse: '-..-.', name: 'Slash' },
    { char: '(', morse: '-.--.', name: 'Open paren' },
    { char: ')', morse: '-.--.-', name: 'Close paren' },
    { char: '&', morse: '.-...', name: 'Ampersand' },
    { char: ':', morse: '---...', name: 'Colon' },
    { char: ';', morse: '-.-.-.', name: 'Semicolon' },
    { char: '=', morse: '-...-', name: 'Equals' },
    { char: '+', morse: '.-.-.', name: 'Plus' },
    { char: '-', morse: '-....-', name: 'Hyphen' },
    { char: '_', morse: '..--.-', name: 'Underscore' },
    { char: '"', morse: '.-..-.', name: 'Quote' },
    { char: '$', morse: '...-..-', name: 'Dollar' },
    { char: '@', morse: '.--.-.', name: 'At sign' },
  ];

  const prosigns = [
    { code: 'AR', morse: '.-.-.', meaning: 'End of message' },
    { code: 'AS', morse: '.-...', meaning: 'Wait' },
    { code: 'BK', morse: '-...-.-', meaning: 'Break' },
    { code: 'BT', morse: '-...-', meaning: 'New paragraph / separator' },
    { code: 'CL', morse: '-.-..-..', meaning: 'Going off the air (closing)' },
    { code: 'CT', morse: '-.-.-', meaning: 'Start copying' },
    { code: 'SK', morse: '...-.-', meaning: 'End of contact' },
    { code: 'SN', morse: '...-.', meaning: 'Understood (same as VE)' },
    { code: 'SOS', morse: '...---...', meaning: 'Distress signal' },
  ];

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        Morse code (CW) uses dots (dits) and dashes (dahs) to represent characters.
        A dash is three times the length of a dot. The space between parts of the same
        letter is one dot length; between letters is three dots; between words is seven dots.
      </p>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-800 mb-2">Timing Reference</h4>
        <ul className="text-blue-700 text-sm space-y-1">
          <li><strong>Dit (dot):</strong> 1 unit</li>
          <li><strong>Dah (dash):</strong> 3 units</li>
          <li><strong>Space between parts of same letter:</strong> 1 unit</li>
          <li><strong>Space between letters:</strong> 3 units</li>
          <li><strong>Space between words:</strong> 7 units</li>
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Letters</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2">
          {letters.map((item) => (
            <div key={item.char} className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-blue-600">{item.char}</div>
              <div className="font-mono text-lg tracking-wider text-gray-800">{item.morse}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Numbers</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {numbers.map((item) => (
            <div key={item.char} className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-blue-600">{item.char}</div>
              <div className="font-mono text-lg tracking-wider text-gray-800">{item.morse}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Punctuation</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {punctuation.map((item) => (
            <div key={item.name} className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-xl font-bold text-blue-600">{item.char}</div>
              <div className="font-mono text-sm tracking-wider text-gray-800">{item.morse}</div>
              <div className="text-xs text-gray-500">{item.name}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">CW Prosigns</h3>
        <p className="text-gray-600 text-sm mb-3">
          Prosigns are sent as a single character (no space between letters).
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {prosigns.map((item) => (
            <div key={item.code} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <span className="font-mono font-bold text-blue-600 min-w-[40px]">{item.code}</span>
              <span className="font-mono text-gray-800 min-w-[80px]">{item.morse}</span>
              <span className="text-gray-600 text-sm">{item.meaning}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-medium text-yellow-800 mb-2">Learning Tips</h4>
        <ul className="text-yellow-700 text-sm space-y-1">
          <li>Learn the sound patterns, not the visual dots and dashes</li>
          <li>Start at 15-20 WPM character speed with extra spacing (Farnsworth method)</li>
          <li>Practice with apps like "Morse Trainer" or "Koch Morse Trainer"</li>
          <li>Use mnemonics sparingly - they can slow you down later</li>
          <li>Listen to on-air CW QSOs to train your ear</li>
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Example: CQ Call</h3>
        <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm overflow-x-auto">
          <div className="whitespace-nowrap">
            <span className="text-blue-600">CQ CQ CQ DE W1ABC W1ABC K</span>
          </div>
          <div className="whitespace-nowrap text-gray-600 mt-2">
            -.-. --.- &nbsp; -.-. --.- &nbsp; -.-. --.- &nbsp; -.. . &nbsp; .-- .---- .- -... -.-. &nbsp; .-- .---- .- -... -.-. &nbsp; -.-
          </div>
        </div>
      </div>
    </div>
  );
}

function RSTSystem() {
  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        The RST system is used to give signal reports. For voice (SSB/FM), only RS is used.
        For CW (Morse code), all three components are used.
      </p>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">R - Readability (1-5)</h3>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="min-w-full text-sm">
            <tbody className="divide-y divide-gray-200">
              <tr><td className="px-4 py-2 font-bold w-12">1</td><td className="px-4 py-2">Unreadable</td></tr>
              <tr><td className="px-4 py-2 font-bold">2</td><td className="px-4 py-2">Barely readable, occasional words distinguishable</td></tr>
              <tr><td className="px-4 py-2 font-bold">3</td><td className="px-4 py-2">Readable with considerable difficulty</td></tr>
              <tr><td className="px-4 py-2 font-bold">4</td><td className="px-4 py-2">Readable with practically no difficulty</td></tr>
              <tr><td className="px-4 py-2 font-bold text-green-600">5</td><td className="px-4 py-2">Perfectly readable</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">S - Signal Strength (1-9)</h3>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="min-w-full text-sm">
            <tbody className="divide-y divide-gray-200">
              <tr><td className="px-4 py-2 font-bold w-12">1</td><td className="px-4 py-2">Faint, barely perceptible</td></tr>
              <tr><td className="px-4 py-2 font-bold">2</td><td className="px-4 py-2">Very weak</td></tr>
              <tr><td className="px-4 py-2 font-bold">3</td><td className="px-4 py-2">Weak</td></tr>
              <tr><td className="px-4 py-2 font-bold">4</td><td className="px-4 py-2">Fair</td></tr>
              <tr><td className="px-4 py-2 font-bold">5</td><td className="px-4 py-2">Fairly good</td></tr>
              <tr><td className="px-4 py-2 font-bold">6</td><td className="px-4 py-2">Good</td></tr>
              <tr><td className="px-4 py-2 font-bold">7</td><td className="px-4 py-2">Moderately strong</td></tr>
              <tr><td className="px-4 py-2 font-bold">8</td><td className="px-4 py-2">Strong</td></tr>
              <tr><td className="px-4 py-2 font-bold text-green-600">9</td><td className="px-4 py-2">Extremely strong</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">T - Tone (1-9) - CW Only</h3>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="min-w-full text-sm">
            <tbody className="divide-y divide-gray-200">
              <tr><td className="px-4 py-2 font-bold w-12">1</td><td className="px-4 py-2">Sixty cycle AC, very rough and broad</td></tr>
              <tr><td className="px-4 py-2 font-bold">5</td><td className="px-4 py-2">Filtered rectified AC, musical, ripple modulated</td></tr>
              <tr><td className="px-4 py-2 font-bold text-green-600">9</td><td className="px-4 py-2">Perfect tone, no trace of ripple or modulation</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-800 mb-2">Common Signal Reports</h4>
        <ul className="text-blue-700 text-sm space-y-1">
          <li><strong>59</strong> - Excellent signal, perfectly readable (most common report)</li>
          <li><strong>57</strong> - Good signal, moderately strong</li>
          <li><strong>55</strong> - Fair signal, readable</li>
          <li><strong>33</strong> - Weak and difficult to read</li>
          <li><strong>599</strong> - Perfect CW signal (tone included)</li>
        </ul>
      </div>
    </div>
  );
}

function PhoneticAlphabet() {
  const alphabet = [
    { letter: 'A', phonetic: 'Alpha', pronunciation: 'AL-fah' },
    { letter: 'B', phonetic: 'Bravo', pronunciation: 'BRAH-voh' },
    { letter: 'C', phonetic: 'Charlie', pronunciation: 'CHAR-lee' },
    { letter: 'D', phonetic: 'Delta', pronunciation: 'DELL-tah' },
    { letter: 'E', phonetic: 'Echo', pronunciation: 'ECK-oh' },
    { letter: 'F', phonetic: 'Foxtrot', pronunciation: 'FOKS-trot' },
    { letter: 'G', phonetic: 'Golf', pronunciation: 'GOLF' },
    { letter: 'H', phonetic: 'Hotel', pronunciation: 'hoh-TELL' },
    { letter: 'I', phonetic: 'India', pronunciation: 'IN-dee-ah' },
    { letter: 'J', phonetic: 'Juliet', pronunciation: 'JEW-lee-ett' },
    { letter: 'K', phonetic: 'Kilo', pronunciation: 'KEY-loh' },
    { letter: 'L', phonetic: 'Lima', pronunciation: 'LEE-mah' },
    { letter: 'M', phonetic: 'Mike', pronunciation: 'MIKE' },
    { letter: 'N', phonetic: 'November', pronunciation: 'no-VEM-ber' },
    { letter: 'O', phonetic: 'Oscar', pronunciation: 'OSS-car' },
    { letter: 'P', phonetic: 'Papa', pronunciation: 'pah-PAH' },
    { letter: 'Q', phonetic: 'Quebec', pronunciation: 'keh-BECK' },
    { letter: 'R', phonetic: 'Romeo', pronunciation: 'ROW-me-oh' },
    { letter: 'S', phonetic: 'Sierra', pronunciation: 'see-AIR-rah' },
    { letter: 'T', phonetic: 'Tango', pronunciation: 'TANG-go' },
    { letter: 'U', phonetic: 'Uniform', pronunciation: 'YOU-nee-form' },
    { letter: 'V', phonetic: 'Victor', pronunciation: 'VIK-tor' },
    { letter: 'W', phonetic: 'Whiskey', pronunciation: 'WISS-key' },
    { letter: 'X', phonetic: 'X-ray', pronunciation: 'ECKS-ray' },
    { letter: 'Y', phonetic: 'Yankee', pronunciation: 'YANG-key' },
    { letter: 'Z', phonetic: 'Zulu', pronunciation: 'ZOO-loo' },
  ];

  const numbers = [
    { digit: '0', phonetic: 'Zero', pronunciation: 'ZEE-ro' },
    { digit: '1', phonetic: 'One', pronunciation: 'WUN' },
    { digit: '2', phonetic: 'Two', pronunciation: 'TOO' },
    { digit: '3', phonetic: 'Three', pronunciation: 'TREE' },
    { digit: '4', phonetic: 'Four', pronunciation: 'FOW-er' },
    { digit: '5', phonetic: 'Five', pronunciation: 'FIFE' },
    { digit: '6', phonetic: 'Six', pronunciation: 'SIX' },
    { digit: '7', phonetic: 'Seven', pronunciation: 'SEV-en' },
    { digit: '8', phonetic: 'Eight', pronunciation: 'AIT' },
    { digit: '9', phonetic: 'Nine', pronunciation: 'NIN-er' },
  ];

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        The NATO phonetic alphabet is used to clearly communicate letters, especially callsigns.
        Using phonetics prevents confusion between similar-sounding letters.
      </p>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Letters</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
          {alphabet.map((item) => (
            <div key={item.letter} className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-blue-600">{item.letter}</div>
              <div className="font-medium text-gray-800">{item.phonetic}</div>
              <div className="text-xs text-gray-500">{item.pronunciation}</div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Numbers</h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {numbers.map((item) => (
            <div key={item.digit} className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-blue-600">{item.digit}</div>
              <div className="font-medium text-gray-800">{item.phonetic}</div>
              <div className="text-xs text-gray-500">{item.pronunciation}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-medium text-yellow-800 mb-2">Example: Spelling W1ABC</h4>
        <p className="text-yellow-700">
          "Whiskey One Alpha Bravo Charlie"
        </p>
      </div>
    </div>
  );
}

function BandPlan() {
  const bands = [
    { band: '160m', freq: '1.8-2.0 MHz', characteristics: 'Night only, regional/DX. "Top Band"', license: 'General+' },
    { band: '80m', freq: '3.5-4.0 MHz', characteristics: 'Night: DX, Day: regional. Popular for nets.', license: 'General+' },
    { band: '60m', freq: '5.3 MHz', characteristics: 'Channelized. USB only. Limited power.', license: 'General+' },
    { band: '40m', freq: '7.0-7.3 MHz', characteristics: 'Day: regional, Night: worldwide. Very popular.', license: 'General+' },
    { band: '30m', freq: '10.1-10.15 MHz', characteristics: 'CW and digital only. Good day/night.', license: 'General+' },
    { band: '20m', freq: '14.0-14.35 MHz', characteristics: 'Best DX band. Daytime propagation.', license: 'General+' },
    { band: '17m', freq: '18.068-18.168 MHz', characteristics: 'Similar to 20m but less crowded.', license: 'General+' },
    { band: '15m', freq: '21.0-21.45 MHz', characteristics: 'Excellent when sunspots are high.', license: 'General+' },
    { band: '12m', freq: '24.89-24.99 MHz', characteristics: 'Good during solar maximum.', license: 'General+' },
    { band: '10m', freq: '28.0-29.7 MHz', characteristics: 'Sporadic E, F2. Can be amazing or dead.', license: 'Tech+' },
    { band: '6m', freq: '50-54 MHz', characteristics: '"Magic Band" - sporadic E skip.', license: 'Tech+' },
    { band: '2m', freq: '144-148 MHz', characteristics: 'VHF. Local/repeaters. FM popular.', license: 'Tech+' },
    { band: '70cm', freq: '420-450 MHz', characteristics: 'UHF. Local/repeaters. Many repeaters.', license: 'Tech+' },
  ];

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        Amateur radio bands and their general characteristics. Actual privileges vary by license class
        and country.
      </p>

      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Band</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Frequency</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">Characteristics</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-700">US License</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {bands.map((b) => (
              <tr key={b.band} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono font-bold text-blue-600 whitespace-nowrap">{b.band}</td>
                <td className="px-4 py-3 text-gray-800 whitespace-nowrap">{b.freq}</td>
                <td className="px-4 py-3 text-gray-600">{b.characteristics}</td>
                <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{b.license}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-800 mb-2">Band Selection Tips</h4>
        <ul className="text-blue-700 text-sm space-y-1">
          <li><strong>Daytime DX:</strong> 20m, 17m, 15m</li>
          <li><strong>Evening/Night:</strong> 40m, 80m</li>
          <li><strong>Local VHF:</strong> 2m, 70cm</li>
          <li><strong>Digital modes:</strong> 20m (14.074 FT8), 40m (7.074 FT8)</li>
        </ul>
      </div>
    </div>
  );
}

function Prosigns() {
  const prosigns = [
    { sign: 'CQ', meaning: 'Calling any station (general call)' },
    { sign: 'DE', meaning: '"From" - identifies your station (e.g., CQ DE W1ABC)' },
    { sign: 'K', meaning: 'Go ahead, over (invitation to transmit)' },
    { sign: 'KN', meaning: 'Go ahead, only the station I\'m working (others stand by)' },
    { sign: 'SK', meaning: 'End of contact, signing off' },
    { sign: 'AR', meaning: 'End of message' },
    { sign: 'BK', meaning: 'Break (pause in transmission)' },
    { sign: 'R', meaning: 'Roger, received/understood' },
    { sign: '73', meaning: 'Best regards (friendly sign-off)' },
    { sign: '88', meaning: 'Love and kisses (YL/XYL)' },
    { sign: 'DX', meaning: 'Long distance/foreign station' },
    { sign: 'OM', meaning: 'Old Man (male operator)' },
    { sign: 'YL', meaning: 'Young Lady (female operator)' },
    { sign: 'XYL', meaning: 'Wife (ex-Young Lady)' },
    { sign: 'HI', meaning: 'Laughter (like "LOL")' },
    { sign: 'FB', meaning: 'Fine Business (great!)' },
    { sign: 'AGN', meaning: 'Again' },
    { sign: 'ANT', meaning: 'Antenna' },
    { sign: 'BT', meaning: 'Separator (like a pause or comma)' },
    { sign: 'CL', meaning: 'Closing station' },
    { sign: 'CUL', meaning: 'See you later' },
    { sign: 'ES', meaning: 'And' },
    { sign: 'HR', meaning: 'Here' },
    { sign: 'HW', meaning: 'How (how copy?)' },
    { sign: 'NR', meaning: 'Number' },
    { sign: 'PSE', meaning: 'Please' },
    { sign: 'PWR', meaning: 'Power' },
    { sign: 'RIG', meaning: 'Radio equipment' },
    { sign: 'RPT', meaning: 'Repeat' },
    { sign: 'RST', meaning: 'Signal report (Readability, Strength, Tone)' },
    { sign: 'SIG', meaning: 'Signal' },
    { sign: 'SKED', meaning: 'Schedule (planned contact)' },
    { sign: 'SRI', meaning: 'Sorry' },
    { sign: 'TKS/TNX', meaning: 'Thanks' },
    { sign: 'TU', meaning: 'Thank you' },
    { sign: 'UR', meaning: 'Your/You\'re' },
    { sign: 'VY', meaning: 'Very' },
    { sign: 'WX', meaning: 'Weather' },
  ];

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        Prosigns and abbreviations commonly used in amateur radio, especially on CW (Morse code)
        but also in voice and digital modes.
      </p>

      <div className="grid gap-2 sm:grid-cols-2">
        {prosigns.map((p) => (
          <div key={p.sign} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
            <span className="font-mono font-bold text-blue-600 min-w-[60px]">{p.sign}</span>
            <span className="text-gray-700 text-sm">{p.meaning}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function UsefulLinks() {
  const links = [
    {
      category: 'Callsign Lookup',
      items: [
        { name: 'QRZ.com', url: 'https://www.qrz.com', description: 'Callsign database and logbook' },
        { name: 'HamCall', url: 'https://hamcall.net', description: 'Callsign lookup service' },
      ],
    },
    {
      category: 'QSL & Award Tracking',
      items: [
        { name: 'ARRL LoTW', url: 'https://lotw.arrl.org', description: 'Logbook of The World - electronic QSL' },
        { name: 'eQSL', url: 'https://www.eqsl.cc', description: 'Electronic QSL card exchange' },
        { name: 'Club Log', url: 'https://clublog.org', description: 'DX logging and DXCC tracking' },
      ],
    },
    {
      category: 'Propagation',
      items: [
        { name: 'VOACAP', url: 'https://www.voacap.com', description: 'HF propagation prediction' },
        { name: 'DX Maps', url: 'https://www.dxmaps.com', description: 'Real-time propagation maps' },
        { name: 'PSK Reporter', url: 'https://pskreporter.info', description: 'Digital mode propagation' },
        { name: 'SolarHam', url: 'https://www.solarham.net', description: 'Solar and space weather' },
      ],
    },
    {
      category: 'Learning & Licensing',
      items: [
        { name: 'ARRL', url: 'https://www.arrl.org', description: 'American Radio Relay League' },
        { name: 'HamStudy', url: 'https://hamstudy.org', description: 'License exam practice' },
        { name: 'Ham Radio Prep', url: 'https://hamradioprep.com', description: 'Online license courses' },
      ],
    },
    {
      category: 'Digital Modes',
      items: [
        { name: 'WSJT-X', url: 'https://wsjt.sourceforge.io', description: 'FT8, FT4, and other weak signal modes' },
        { name: 'JS8Call', url: 'http://js8call.com', description: 'Keyboard-to-keyboard digital mode' },
        { name: 'fldigi', url: 'http://www.w1hkj.com', description: 'Multi-mode digital software' },
      ],
    },
    {
      category: 'Contests & Special Events',
      items: [
        { name: 'Contest Calendar', url: 'https://www.contestcalendar.com', description: 'Upcoming contest schedule' },
        { name: 'DX World', url: 'https://dx-world.net', description: 'DXpeditions and special events' },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <p className="text-gray-600">
        Useful websites and resources for amateur radio operators.
      </p>

      {links.map((category) => (
        <div key={category.category}>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">{category.category}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {category.items.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
              >
                <div className="font-medium text-blue-600">{link.name}</div>
                <div className="text-sm text-gray-500">{link.description}</div>
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
