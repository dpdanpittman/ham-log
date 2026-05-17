import { useState } from 'react';
import { OTHER_SERVICES, SERVICE_ORDER } from '../data/otherServices';

export default function OtherServices() {
  const [activeService, setActiveService] = useState('cb');

  const service = OTHER_SERVICES[activeService];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Other Radio Services</h2>
        <p className="text-gray-600 text-sm mt-1">
          Non-amateur radio services that hams often interact with
        </p>
      </div>

      {/* Service Tabs */}
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-2 min-w-max sm:flex-wrap">
          {SERVICE_ORDER.map((key) => (
            <button
              key={key}
              onClick={() => setActiveService(key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeService === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {OTHER_SERVICES[key].name}
            </button>
          ))}
        </div>
      </div>

      {/* Service Content */}
      <div className="bg-white rounded-lg shadow">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-800">{service.name}</h3>
          <p className="text-gray-600 mt-2">{service.description}</p>
        </div>

        {/* Rules */}
        <div className="p-6 border-b border-gray-200 bg-gray-50">
          <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
            Rules & Regulations
          </h4>
          <ul className="space-y-2">
            {service.rules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <svg className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-gray-700">{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Channels Table */}
        <div className="p-6">
          <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
            {activeService === 'nist' ? 'Stations' : 'Channels'}
          </h4>

          <div className="overflow-x-auto -mx-6 px-6">
            {activeService === 'nist' ? (
              <NISTTable stations={service.channels} />
            ) : (
              <ChannelsTable channels={service.channels} serviceType={activeService} />
            )}
          </div>

          {/* GMRS Repeater Inputs */}
          {activeService === 'gmrs' && service.repeaterInputs && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">
                Repeater Input Frequencies
              </h4>
              <div className="overflow-x-auto -mx-6 px-6">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Channel</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Frequency (MHz)</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {service.repeaterInputs.map((ch, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-2 font-medium text-gray-800">{ch.ch}</td>
                        <td className="px-4 py-2 font-mono text-blue-600">{ch.freq.toFixed(4)}</td>
                        <td className="px-4 py-2 text-gray-600">{ch.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex gap-3">
          <svg className="w-6 h-6 text-blue-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="font-medium text-blue-800">For Ham Radio Operators</h4>
            <p className="text-blue-700 text-sm mt-1">
              While you can monitor these services, remember that your amateur radio license does not authorize
              you to transmit on these frequencies (except where there is overlap with amateur bands).
              Each service has its own licensing requirements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChannelsTable({ channels, serviceType }) {
  return (
    <table className="min-w-full text-sm">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Channel</th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Frequency (MHz)</th>
          {(serviceType === 'frs' || serviceType === 'gmrs') && (
            <th className="px-4 py-2 text-left font-semibold text-gray-700">Power</th>
          )}
          {serviceType === 'murs' && (
            <th className="px-4 py-2 text-left font-semibold text-gray-700">Bandwidth</th>
          )}
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Notes</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {channels.map((ch, idx) => (
          <tr key={idx} className="hover:bg-gray-50">
            <td className="px-4 py-2 font-medium text-gray-800">{ch.ch}</td>
            <td className="px-4 py-2 font-mono text-blue-600">
              {typeof ch.freq === 'number' ? ch.freq.toFixed(serviceType === 'cb' ? 3 : 4) : ch.freq}
            </td>
            {(serviceType === 'frs' || serviceType === 'gmrs') && (
              <td className="px-4 py-2 text-gray-600">{ch.power || '-'}</td>
            )}
            {serviceType === 'murs' && (
              <td className="px-4 py-2 text-gray-600">{ch.bandwidth || '-'}</td>
            )}
            <td className="px-4 py-2 text-gray-600">
              {ch.notes ? (
                <span className={ch.notes.includes('Emergency') || ch.notes.includes('Distress') ? 'text-red-600 font-medium' : ''}>
                  {ch.notes}
                </span>
              ) : (
                '-'
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function NISTTable({ stations }) {
  return (
    <table className="min-w-full text-sm">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Station</th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Frequency (MHz)</th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Location</th>
          <th className="px-4 py-2 text-left font-semibold text-gray-700">Notes</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {stations.map((station, idx) => (
          <tr key={idx} className="hover:bg-gray-50">
            <td className="px-4 py-2 font-medium text-gray-800">{station.station}</td>
            <td className="px-4 py-2 font-mono text-blue-600">{station.freq.toFixed(3)}</td>
            <td className="px-4 py-2 text-gray-600">{station.location}</td>
            <td className="px-4 py-2 text-gray-600">{station.notes}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
