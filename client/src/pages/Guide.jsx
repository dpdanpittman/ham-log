import { useState } from 'react';
import { Link } from 'react-router-dom';

const SECTIONS = [
  { id: 'basics', label: 'Logging Basics' },
  { id: 'swl', label: 'SWL / Receive Only' },
  { id: 'fields', label: 'Field Guide' },
  { id: 'tips', label: 'Tips & Best Practices' },
];

export default function Guide() {
  const [activeSection, setActiveSection] = useState('basics');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold text-gray-800">Getting Started Guide</h2>
        <Link
          to="/resources"
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          View Q-Codes & Resources →
        </Link>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeSection === section.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {section.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow p-6">
        {activeSection === 'basics' && <LoggingBasics />}
        {activeSection === 'swl' && <SWLGuide />}
        {activeSection === 'fields' && <FieldGuide />}
        {activeSection === 'tips' && <TipsSection />}
      </div>
    </div>
  );
}

function LoggingBasics() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">What is a QSO?</h3>
        <p className="text-gray-600 mb-4">
          A QSO is a two-way radio contact between amateur radio operators. When you make a contact,
          you log the details so you can track your activity, apply for awards, and confirm contacts
          with other stations.
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Minimum Information to Log</h3>
        <p className="text-gray-600 mb-3">
          At minimum, every QSO should include these <strong>required fields</strong>:
        </p>
        <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
          <li><strong>Date & Time (UTC)</strong> - When the contact happened</li>
          <li><strong>Callsign</strong> - The other station's callsign</li>
          <li><strong>Band</strong> - Which frequency band you used (e.g., 20m, 40m)</li>
          <li><strong>Mode</strong> - How you communicated (SSB, CW, FT8, etc.)</li>
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Typical QSO Exchange</h3>
        <div className="bg-gray-50 rounded-lg p-4 font-mono text-sm">
          <p className="text-blue-600">You: "CQ CQ CQ, this is W1ABC, Whiskey One Alpha Bravo Charlie"</p>
          <p className="text-green-600 mt-2">Them: "W1ABC, this is K2XYZ, you're 59 in New York"</p>
          <p className="text-blue-600 mt-2">You: "K2XYZ, thanks! You're also 59 here in Boston. Name is John."</p>
          <p className="text-green-600 mt-2">Them: "Thanks John, I'm Mike. 73!"</p>
          <p className="text-blue-600 mt-2">You: "73, K2XYZ. W1ABC clear."</p>
        </div>
        <p className="text-gray-500 text-sm mt-2">
          From this exchange, you'd log: Callsign (K2XYZ), RST Sent (59), RST Received (59),
          Name (Mike), QTH (New York).
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Why Use UTC Time?</h3>
        <p className="text-gray-600">
          Ham radio uses UTC (Coordinated Universal Time) so operators worldwide can reference the
          same time regardless of time zones. Your computer/phone's current UTC time is shown when
          you open the QSO form. If you're logging a past contact, convert your local time to UTC.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
          <p className="text-blue-800 text-sm">
            <strong>Tip:</strong> Many hams set a clock in their shack to UTC time to make logging easier.
          </p>
        </div>
      </div>
    </div>
  );
}

function SWLGuide() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">What is SWL?</h3>
        <p className="text-gray-600 mb-4">
          SWL stands for <strong>Short Wave Listening</strong>. If you're just listening to ham radio
          without transmitting (maybe you don't have a license yet, or you're learning), you can still
          log what you hear!
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">How to Log Receive-Only Contacts</h3>
        <p className="text-gray-600 mb-3">
          When you're only receiving, here's what to fill in:
        </p>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-700">Field</th>
                <th className="px-4 py-2 text-left font-medium text-gray-700">What to Enter</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="px-4 py-2 font-medium">Callsign</td>
                <td className="px-4 py-2 text-gray-600">The station you heard</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-medium">Date/Time</td>
                <td className="px-4 py-2 text-gray-600">When you heard them (UTC)</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-medium">Band & Frequency</td>
                <td className="px-4 py-2 text-gray-600">Where you heard them</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-medium">Mode</td>
                <td className="px-4 py-2 text-gray-600">SSB, CW, FT8, etc.</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-medium">RST Sent</td>
                <td className="px-4 py-2 text-gray-600">Leave blank or enter "000"</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-medium">RST Received</td>
                <td className="px-4 py-2 text-gray-600">Your assessment of their signal</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-medium">Notes</td>
                <td className="px-4 py-2 text-gray-600">Add "SWL" or "Receive only" to mark it</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-medium text-yellow-800 mb-2">Important Note</h4>
        <p className="text-yellow-700 text-sm">
          SWL logs are for your personal records and learning. They don't count toward awards
          like DXCC or WAS, which require two-way contacts. However, they're great for practicing
          your logging skills and tracking interesting stations you've heard!
        </p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">SWL Tips</h3>
        <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
          <li>Listen to CQ calls to learn proper procedures</li>
          <li>FT8 on 14.074 MHz is great for seeing callsigns (use WSJT-X software)</li>
          <li>Try 20m (14 MHz) during the day for worldwide stations</li>
          <li>Try 40m (7 MHz) in the evening for regional contacts</li>
          <li>Log everything - it helps you learn band conditions and propagation</li>
        </ul>
      </div>
    </div>
  );
}

function FieldGuide() {
  const fields = [
    {
      name: 'Date & Time (UTC)',
      required: true,
      description: 'The date and time of your contact in Coordinated Universal Time. Ham radio standardizes on UTC so contacts can be matched regardless of time zone.',
      example: '2024-03-15 14:30 UTC',
    },
    {
      name: 'Callsign',
      required: true,
      description: 'The unique identifier of the station you contacted. Every licensed amateur has a callsign assigned by their country.',
      example: 'W1ABC, VE3XYZ, JA1ABC, G4ABC',
    },
    {
      name: 'Band',
      required: true,
      description: 'The amateur radio band used for the contact. Different bands have different propagation characteristics.',
      example: '20m = worldwide daytime, 40m = regional/night, 2m = local VHF',
    },
    {
      name: 'Mode',
      required: true,
      description: 'The transmission mode used.',
      example: 'SSB (voice), CW (Morse), FT8/FT4 (digital), FM (VHF/UHF voice)',
    },
    {
      name: 'Frequency',
      required: false,
      description: 'The exact frequency in MHz. Helpful for finding stations again or correlating with band plans.',
      example: '14.250 MHz, 7.185 MHz',
    },
    {
      name: 'RST Sent / Received',
      required: false,
      description: 'Signal reports using the RST system: Readability (1-5), Strength (1-9), Tone (1-9, CW only). For voice, just use RS (e.g., 59).',
      example: '59 = Loud and clear, 55 = Readable with some noise, 33 = Weak and hard to copy',
    },
    {
      name: 'Name',
      required: false,
      description: 'The operator\'s first name, if exchanged during the QSO.',
      example: 'John, Mike, etc.',
    },
    {
      name: 'QTH',
      required: false,
      description: 'QTH is Q-code for "location." Enter their city, town, or general area.',
      example: 'Boston, MA or Near London',
    },
    {
      name: 'Grid Square',
      required: false,
      description: 'Maidenhead grid locator - a geographic coordinate system used by hams. 4 or 6 characters.',
      example: 'FN42 (Boston area), IO91 (London area)',
    },
    {
      name: 'Country',
      required: false,
      description: 'The DXCC entity (country). Used for tracking progress toward the DXCC award.',
      example: 'United States, Canada, Japan, England',
    },
    {
      name: 'State/Province',
      required: false,
      description: 'US state or Canadian province. Used for the Worked All States (WAS) award.',
      example: 'CA, TX, ON, BC',
    },
    {
      name: 'Power',
      required: false,
      description: 'Your transmit power in watts. Useful for QRP (low power) contacts.',
      example: '100W, 5W (QRP)',
    },
    {
      name: 'QSL Sent/Received',
      required: false,
      description: 'QSL cards are postcards that confirm contacts. Track whether you\'ve sent or received confirmation.',
      example: 'Y = Yes, N = No, R = Requested',
    },
    {
      name: 'Notes',
      required: false,
      description: 'Any additional information about the contact.',
      example: 'Contest exchange, antenna used, weather conditions, SWL',
    },
  ];

  return (
    <div className="space-y-4">
      <p className="text-gray-600 mb-4">
        Here's a detailed explanation of each field in the QSO form. Fields marked with * are required.
      </p>
      <div className="space-y-4">
        {fields.map((field, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <h4 className="font-medium text-gray-800">{field.name}</h4>
              {field.required && (
                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">Required</span>
              )}
            </div>
            <p className="text-gray-600 text-sm mb-2">{field.description}</p>
            <p className="text-xs text-gray-500">
              <strong>Example:</strong> {field.example}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TipsSection() {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Logging Best Practices</h3>
        <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
          <li><strong>Log immediately</strong> - Don't wait until after your session. Log each QSO right after it ends.</li>
          <li><strong>Double-check callsigns</strong> - Getting the callsign wrong means the contact can't be confirmed.</li>
          <li><strong>Use UTC consistently</strong> - All times should be in UTC, not local time.</li>
          <li><strong>Be honest with RST</strong> - Log what you actually heard, not just "59" every time.</li>
          <li><strong>Add notes for memorable contacts</strong> - You'll appreciate the details later!</li>
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Common Mistakes to Avoid</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="font-medium text-red-800 mb-1">Don't</p>
            <p className="text-red-700 text-sm">Log contacts in local time</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="font-medium text-green-800 mb-1">Do</p>
            <p className="text-green-700 text-sm">Always use UTC time</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="font-medium text-red-800 mb-1">Don't</p>
            <p className="text-red-700 text-sm">Guess at callsigns you didn't fully copy</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="font-medium text-green-800 mb-1">Do</p>
            <p className="text-green-700 text-sm">Ask for repeats until you're sure</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="font-medium text-red-800 mb-1">Don't</p>
            <p className="text-red-700 text-sm">Forget to log frequency for FT8/digital modes</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="font-medium text-green-800 mb-1">Do</p>
            <p className="text-green-700 text-sm">Log exact frequency for QSO matching</p>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Award Tracking Tips</h3>
        <p className="text-gray-600 mb-3">
          If you're working toward awards, make sure to log:
        </p>
        <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
          <li><strong>For DXCC:</strong> Always enter the country name</li>
          <li><strong>For WAS:</strong> Enter the US state code (2 letters)</li>
          <li><strong>For Grid squares:</strong> Get the grid from the other station or look it up</li>
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Exporting Your Log</h3>
        <p className="text-gray-600">
          You can export your log in ADIF format from the <Link to="/settings" className="text-blue-600 hover:underline">Settings</Link> page.
          ADIF (Amateur Data Interchange Format) is the standard format used by LoTW, eQSL, QRZ, and other services.
        </p>
      </div>
    </div>
  );
}
