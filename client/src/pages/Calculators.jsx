import { useState } from 'react';

const CALCULATOR_TYPES = [
  { id: 'dipole', name: 'Dipole', icon: '—' },
  { id: 'vertical', name: 'Vertical (1/4 wave)', icon: '|' },
  { id: 'jpole', name: 'J-Pole', icon: 'J' },
  { id: 'quad', name: 'Quad Loop', icon: '◻' },
  { id: 'yagi', name: 'Yagi Elements', icon: '→' },
  { id: 'ohms', name: 'Ohm\'s Law', icon: 'Ω' },
  { id: 'wavelength', name: 'Wavelength', icon: 'λ' },
];

// Common frequencies for quick selection
const COMMON_FREQUENCIES = [
  { band: '160m', freq: 1.9 },
  { band: '80m', freq: 3.75 },
  { band: '40m', freq: 7.15 },
  { band: '30m', freq: 10.125 },
  { band: '20m', freq: 14.175 },
  { band: '17m', freq: 18.1 },
  { band: '15m', freq: 21.225 },
  { band: '12m', freq: 24.94 },
  { band: '10m', freq: 28.4 },
  { band: '6m', freq: 50.5 },
  { band: '2m', freq: 146.0 },
  { band: '70cm', freq: 440.0 },
];

export default function Calculators() {
  const [activeCalc, setActiveCalc] = useState('dipole');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Ham Radio Calculators</h2>
        <p className="text-gray-600 text-sm mt-1">
          Calculate antenna lengths, electrical values, and more
        </p>
      </div>

      {/* Calculator Tabs */}
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-2 min-w-max sm:flex-wrap">
          {CALCULATOR_TYPES.map((calc) => (
            <button
              key={calc.id}
              onClick={() => setActiveCalc(calc.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeCalc === calc.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span className="mr-1">{calc.icon}</span> {calc.name}
            </button>
          ))}
        </div>
      </div>

      {/* Calculator Content */}
      <div className="bg-white rounded-lg shadow p-6">
        {activeCalc === 'dipole' && <DipoleCalculator />}
        {activeCalc === 'vertical' && <VerticalCalculator />}
        {activeCalc === 'jpole' && <JPoleCalculator />}
        {activeCalc === 'quad' && <QuadCalculator />}
        {activeCalc === 'yagi' && <YagiCalculator />}
        {activeCalc === 'ohms' && <OhmsLawCalculator />}
        {activeCalc === 'wavelength' && <WavelengthCalculator />}
      </div>

      {/* Formulas Reference */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Reference Formulas</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <FormulaCard
            title="Half-Wave Dipole"
            formula="Length (ft) = 468 / f(MHz)"
            note="Total length, divide by 2 for each leg"
          />
          <FormulaCard
            title="Quarter-Wave Vertical"
            formula="Length (ft) = 234 / f(MHz)"
            note="Ground plane radials same length"
          />
          <FormulaCard
            title="Full Wavelength"
            formula="λ (ft) = 984 / f(MHz)"
            note="Speed of light / frequency"
          />
          <FormulaCard
            title="Ohm's Law"
            formula="V = I × R"
            note="Voltage = Current × Resistance"
          />
          <FormulaCard
            title="Power"
            formula="P = V × I = I²R = V²/R"
            note="Watts = Volts × Amps"
          />
          <FormulaCard
            title="Velocity Factor"
            formula="Length × VF"
            note="Typical: 0.95 (wire), 0.66 (coax)"
          />
        </div>
      </div>
    </div>
  );
}

function FormulaCard({ title, formula, note }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h4 className="font-medium text-gray-800">{title}</h4>
      <p className="font-mono text-blue-600 mt-1">{formula}</p>
      <p className="text-gray-500 text-xs mt-1">{note}</p>
    </div>
  );
}

function FrequencyInput({ frequency, setFrequency, label = 'Frequency (MHz)' }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="flex gap-2">
        <input
          type="number"
          step="0.001"
          value={frequency}
          onChange={(e) => setFrequency(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="Enter frequency"
        />
        <select
          onChange={(e) => setFrequency(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg bg-white"
          value=""
        >
          <option value="" disabled>Band</option>
          {COMMON_FREQUENCIES.map((f) => (
            <option key={f.band} value={f.freq}>
              {f.band}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function ResultDisplay({ label, feet, meters, inches }) {
  return (
    <div className="bg-blue-50 rounded-lg p-4">
      <h4 className="text-sm font-medium text-blue-800">{label}</h4>
      <div className="mt-2 grid grid-cols-2 gap-4">
        <div>
          <span className="text-2xl font-bold text-blue-600">{feet}</span>
          <span className="text-blue-600 ml-1">feet</span>
          {inches && (
            <span className="text-blue-500 ml-2 text-sm">({inches})</span>
          )}
        </div>
        <div>
          <span className="text-2xl font-bold text-blue-600">{meters}</span>
          <span className="text-blue-600 ml-1">meters</span>
        </div>
      </div>
    </div>
  );
}

function feetToInches(feet) {
  const wholeFeet = Math.floor(feet);
  const inches = Math.round((feet - wholeFeet) * 12);
  return `${wholeFeet}' ${inches}"`;
}

function DipoleCalculator() {
  const [frequency, setFrequency] = useState('14.175');
  const [velocityFactor, setVelocityFactor] = useState('0.95');

  const freq = parseFloat(frequency) || 0;
  const vf = parseFloat(velocityFactor) || 0.95;

  const totalLength = freq > 0 ? (468 / freq) * vf : 0;
  const eachLeg = totalLength / 2;
  const totalMeters = totalLength * 0.3048;
  const legMeters = eachLeg * 0.3048;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Half-Wave Dipole Calculator</h3>
        <p className="text-gray-600 text-sm mt-1">
          Calculate the length of a half-wave dipole antenna
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FrequencyInput frequency={frequency} setFrequency={setFrequency} />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Velocity Factor</label>
          <input
            type="number"
            step="0.01"
            value={velocityFactor}
            onChange={(e) => setVelocityFactor(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            placeholder="0.95 for bare wire"
          />
          <p className="text-xs text-gray-500 mt-1">0.95 bare wire, 0.97 insulated</p>
        </div>
      </div>

      {freq > 0 && (
        <div className="space-y-4">
          <ResultDisplay
            label="Total Dipole Length"
            feet={totalLength.toFixed(2)}
            meters={totalMeters.toFixed(2)}
            inches={feetToInches(totalLength)}
          />
          <ResultDisplay
            label="Each Leg (from center)"
            feet={eachLeg.toFixed(2)}
            meters={legMeters.toFixed(2)}
            inches={feetToInches(eachLeg)}
          />
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-700 mb-2">Dipole Tips</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Cut slightly long and trim for lowest SWR</li>
          <li>• Height affects impedance - higher is better</li>
          <li>• Feedpoint impedance is approximately 73 ohms</li>
          <li>• Inverted-V configuration lowers impedance to ~50 ohms</li>
        </ul>
      </div>
    </div>
  );
}

function VerticalCalculator() {
  const [frequency, setFrequency] = useState('14.175');
  const [velocityFactor, setVelocityFactor] = useState('0.95');

  const freq = parseFloat(frequency) || 0;
  const vf = parseFloat(velocityFactor) || 0.95;

  const quarterWave = freq > 0 ? (234 / freq) * vf : 0;
  const quarterMeters = quarterWave * 0.3048;
  const fiveEighths = freq > 0 ? (585 / freq) * vf : 0;
  const fiveEighthsMeters = fiveEighths * 0.3048;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Vertical Antenna Calculator</h3>
        <p className="text-gray-600 text-sm mt-1">
          Calculate vertical antenna and ground radial lengths
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FrequencyInput frequency={frequency} setFrequency={setFrequency} />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Velocity Factor</label>
          <input
            type="number"
            step="0.01"
            value={velocityFactor}
            onChange={(e) => setVelocityFactor(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
      </div>

      {freq > 0 && (
        <div className="space-y-4">
          <ResultDisplay
            label="1/4 Wave Vertical Element"
            feet={quarterWave.toFixed(2)}
            meters={quarterMeters.toFixed(2)}
            inches={feetToInches(quarterWave)}
          />
          <ResultDisplay
            label="Ground Radials (each)"
            feet={quarterWave.toFixed(2)}
            meters={quarterMeters.toFixed(2)}
            inches={feetToInches(quarterWave)}
          />
          <ResultDisplay
            label="5/8 Wave Vertical"
            feet={fiveEighths.toFixed(2)}
            meters={fiveEighthsMeters.toFixed(2)}
            inches={feetToInches(fiveEighths)}
          />
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-700 mb-2">Vertical Tips</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Use 4 or more ground radials for best performance</li>
          <li>• Feedpoint impedance is approximately 36 ohms</li>
          <li>• 5/8 wave has ~3dB gain over 1/4 wave</li>
          <li>• Good ground system is essential</li>
        </ul>
      </div>
    </div>
  );
}

function JPoleCalculator() {
  const [frequency, setFrequency] = useState('146.0');
  const [velocityFactor, setVelocityFactor] = useState('0.95');

  const freq = parseFloat(frequency) || 0;
  const vf = parseFloat(velocityFactor) || 0.95;

  // J-Pole dimensions
  const threeQuarter = freq > 0 ? (234 * 3 / freq) * vf : 0; // 3/4 wave section
  const quarterStub = freq > 0 ? (234 / freq) * vf : 0; // 1/4 wave stub
  const gap = freq > 0 ? (2 / freq) * vf : 0; // Gap at top
  const feedPoint = quarterStub * 0.05; // ~5% up from bottom

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">J-Pole Calculator</h3>
        <p className="text-gray-600 text-sm mt-1">
          Calculate J-Pole antenna dimensions for VHF/UHF
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FrequencyInput frequency={frequency} setFrequency={setFrequency} />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Velocity Factor</label>
          <input
            type="number"
            step="0.01"
            value={velocityFactor}
            onChange={(e) => setVelocityFactor(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
      </div>

      {freq > 0 && (
        <div className="space-y-4">
          <ResultDisplay
            label="Radiator (3/4 wave)"
            feet={threeQuarter.toFixed(2)}
            meters={(threeQuarter * 0.3048).toFixed(2)}
            inches={feetToInches(threeQuarter)}
          />
          <ResultDisplay
            label="Stub (1/4 wave)"
            feet={quarterStub.toFixed(2)}
            meters={(quarterStub * 0.3048).toFixed(2)}
            inches={feetToInches(quarterStub)}
          />
          <ResultDisplay
            label="Feed Point (from bottom)"
            feet={feedPoint.toFixed(2)}
            meters={(feedPoint * 0.3048).toFixed(3)}
            inches={feetToInches(feedPoint)}
          />
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-700 mb-2">J-Pole Tips</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Popular for VHF/UHF - easy to build from copper pipe</li>
          <li>• Adjust feed point for best SWR</li>
          <li>• Gap between elements is typically 1-2 inches</li>
          <li>• Requires no ground plane</li>
        </ul>
      </div>
    </div>
  );
}

function QuadCalculator() {
  const [frequency, setFrequency] = useState('14.175');
  const [velocityFactor, setVelocityFactor] = useState('0.95');

  const freq = parseFloat(frequency) || 0;
  const vf = parseFloat(velocityFactor) || 0.95;

  const fullWave = freq > 0 ? (1005 / freq) * vf : 0;
  const sideLength = fullWave / 4;
  const reflector = fullWave * 1.05;
  const reflectorSide = reflector / 4;
  const director = fullWave * 0.95;
  const directorSide = director / 4;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Quad Loop Calculator</h3>
        <p className="text-gray-600 text-sm mt-1">
          Calculate cubical quad antenna element dimensions
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FrequencyInput frequency={frequency} setFrequency={setFrequency} />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Velocity Factor</label>
          <input
            type="number"
            step="0.01"
            value={velocityFactor}
            onChange={(e) => setVelocityFactor(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
      </div>

      {freq > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ResultDisplay
              label="Driven Element (total loop)"
              feet={fullWave.toFixed(2)}
              meters={(fullWave * 0.3048).toFixed(2)}
            />
            <ResultDisplay
              label="Driven Element (each side)"
              feet={sideLength.toFixed(2)}
              meters={(sideLength * 0.3048).toFixed(2)}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ResultDisplay
              label="Reflector (total loop)"
              feet={reflector.toFixed(2)}
              meters={(reflector * 0.3048).toFixed(2)}
            />
            <ResultDisplay
              label="Reflector (each side)"
              feet={reflectorSide.toFixed(2)}
              meters={(reflectorSide * 0.3048).toFixed(2)}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ResultDisplay
              label="Director (total loop)"
              feet={director.toFixed(2)}
              meters={(director * 0.3048).toFixed(2)}
            />
            <ResultDisplay
              label="Director (each side)"
              feet={directorSide.toFixed(2)}
              meters={(directorSide * 0.3048).toFixed(2)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function YagiCalculator() {
  const [frequency, setFrequency] = useState('14.175');
  const [velocityFactor, setVelocityFactor] = useState('0.95');

  const freq = parseFloat(frequency) || 0;
  const vf = parseFloat(velocityFactor) || 0.95;

  const driven = freq > 0 ? (468 / freq) * vf : 0;
  const reflector = driven * 1.05;
  const director1 = driven * 0.95;
  const director2 = driven * 0.91;
  const spacing = freq > 0 ? (984 / freq) * 0.2 : 0; // ~0.2 wavelength

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Yagi Element Calculator</h3>
        <p className="text-gray-600 text-sm mt-1">
          Calculate Yagi-Uda antenna element lengths
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FrequencyInput frequency={frequency} setFrequency={setFrequency} />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Velocity Factor</label>
          <input
            type="number"
            step="0.01"
            value={velocityFactor}
            onChange={(e) => setVelocityFactor(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
      </div>

      {freq > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm mt-4">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Element</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Length (ft)</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Length (m)</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">% of Driven</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr>
                <td className="px-4 py-2 font-medium">Reflector</td>
                <td className="px-4 py-2 font-mono text-blue-600">{reflector.toFixed(2)}</td>
                <td className="px-4 py-2 font-mono">{(reflector * 0.3048).toFixed(2)}</td>
                <td className="px-4 py-2">105%</td>
              </tr>
              <tr className="bg-blue-50">
                <td className="px-4 py-2 font-medium">Driven Element</td>
                <td className="px-4 py-2 font-mono text-blue-600">{driven.toFixed(2)}</td>
                <td className="px-4 py-2 font-mono">{(driven * 0.3048).toFixed(2)}</td>
                <td className="px-4 py-2">100%</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-medium">Director 1</td>
                <td className="px-4 py-2 font-mono text-blue-600">{director1.toFixed(2)}</td>
                <td className="px-4 py-2 font-mono">{(director1 * 0.3048).toFixed(2)}</td>
                <td className="px-4 py-2">95%</td>
              </tr>
              <tr>
                <td className="px-4 py-2 font-medium">Director 2</td>
                <td className="px-4 py-2 font-mono text-blue-600">{director2.toFixed(2)}</td>
                <td className="px-4 py-2 font-mono">{(director2 * 0.3048).toFixed(2)}</td>
                <td className="px-4 py-2">91%</td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm text-gray-600 mt-2">
            Element spacing: approximately {spacing.toFixed(2)} ft ({(spacing * 0.3048).toFixed(2)} m) - 0.2λ
          </p>
        </div>
      )}
    </div>
  );
}

function OhmsLawCalculator() {
  const [voltage, setVoltage] = useState('');
  const [current, setCurrent] = useState('');
  const [resistance, setResistance] = useState('');
  const [power, setPower] = useState('');

  function calculate(known1, known2, value1, value2) {
    const v1 = parseFloat(value1);
    const v2 = parseFloat(value2);
    if (isNaN(v1) || isNaN(v2)) return null;

    if (known1 === 'V' && known2 === 'I') {
      return { R: (v1 / v2).toFixed(4), P: (v1 * v2).toFixed(4) };
    }
    if (known1 === 'V' && known2 === 'R') {
      return { I: (v1 / v2).toFixed(4), P: ((v1 * v1) / v2).toFixed(4) };
    }
    if (known1 === 'I' && known2 === 'R') {
      return { V: (v1 * v2).toFixed(4), P: (v1 * v1 * v2).toFixed(4) };
    }
    if (known1 === 'P' && known2 === 'V') {
      return { I: (v1 / v2).toFixed(4), R: ((v2 * v2) / v1).toFixed(4) };
    }
    if (known1 === 'P' && known2 === 'I') {
      return { V: (v1 / v2).toFixed(4), R: (v1 / (v2 * v2)).toFixed(4) };
    }
    if (known1 === 'P' && known2 === 'R') {
      const i = Math.sqrt(v1 / v2);
      return { I: i.toFixed(4), V: (i * v2).toFixed(4) };
    }
    return null;
  }

  // Determine what we can calculate
  let results = null;
  if (voltage && current) results = calculate('V', 'I', voltage, current);
  else if (voltage && resistance) results = calculate('V', 'R', voltage, resistance);
  else if (current && resistance) results = calculate('I', 'R', current, resistance);
  else if (power && voltage) results = calculate('P', 'V', power, voltage);
  else if (power && current) results = calculate('P', 'I', power, current);
  else if (power && resistance) results = calculate('P', 'R', power, resistance);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Ohm's Law Calculator</h3>
        <p className="text-gray-600 text-sm mt-1">
          Enter any two values to calculate the others
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Voltage (V)</label>
          <input
            type="number"
            step="0.01"
            value={voltage}
            onChange={(e) => setVoltage(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            placeholder="Volts"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Current (A)</label>
          <input
            type="number"
            step="0.01"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            placeholder="Amps"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Resistance (Ω)</label>
          <input
            type="number"
            step="0.01"
            value={resistance}
            onChange={(e) => setResistance(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            placeholder="Ohms"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Power (W)</label>
          <input
            type="number"
            step="0.01"
            value={power}
            onChange={(e) => setPower(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            placeholder="Watts"
          />
        </div>
      </div>

      {results && (
        <div className="bg-blue-50 rounded-lg p-4">
          <h4 className="font-medium text-blue-800 mb-2">Calculated Values</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {results.V && <div><span className="text-blue-600 font-medium">Voltage:</span> {results.V} V</div>}
            {results.I && <div><span className="text-blue-600 font-medium">Current:</span> {results.I} A</div>}
            {results.R && <div><span className="text-blue-600 font-medium">Resistance:</span> {results.R} Ω</div>}
            {results.P && <div><span className="text-blue-600 font-medium">Power:</span> {results.P} W</div>}
          </div>
        </div>
      )}

      <button
        onClick={() => { setVoltage(''); setCurrent(''); setResistance(''); setPower(''); }}
        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm text-gray-700"
      >
        Clear All
      </button>
    </div>
  );
}

function WavelengthCalculator() {
  const [frequency, setFrequency] = useState('14.175');

  const freq = parseFloat(frequency) || 0;
  const wavelengthFeet = freq > 0 ? 984 / freq : 0;
  const wavelengthMeters = freq > 0 ? 299.792 / freq : 0;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Wavelength Calculator</h3>
        <p className="text-gray-600 text-sm mt-1">
          Calculate wavelength and fractional wavelengths
        </p>
      </div>

      <FrequencyInput frequency={frequency} setFrequency={setFrequency} />

      {freq > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Fraction</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Feet</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Meters</th>
                <th className="px-4 py-2 text-left font-semibold text-gray-700">Inches</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {[
                { name: '1λ (Full wave)', mult: 1 },
                { name: '3/4λ', mult: 0.75 },
                { name: '5/8λ', mult: 0.625 },
                { name: '1/2λ (Half wave)', mult: 0.5 },
                { name: '1/4λ (Quarter wave)', mult: 0.25 },
                { name: '1/8λ', mult: 0.125 },
              ].map((row) => (
                <tr key={row.name} className={row.mult === 0.5 || row.mult === 0.25 ? 'bg-blue-50' : ''}>
                  <td className="px-4 py-2 font-medium">{row.name}</td>
                  <td className="px-4 py-2 font-mono text-blue-600">{(wavelengthFeet * row.mult).toFixed(2)}</td>
                  <td className="px-4 py-2 font-mono">{(wavelengthMeters * row.mult).toFixed(2)}</td>
                  <td className="px-4 py-2 font-mono text-gray-600">{(wavelengthFeet * row.mult * 12).toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
