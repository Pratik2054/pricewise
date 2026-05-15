import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRedirect } from '../context/RedirectContext';
import WishlistButton from './WishlistButton';

const AMENITY_ICONS = { WiFi:'📶', Charging:'🔌', Blanket:'🛏️', Movie:'🎬', Snacks:'🍿', Water:'💧', Pillow:'🛌' };
const CLASS_COLORS = {
  SL:'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  '2S':'bg-slate-100 text-slate-600',
  '3A':'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300',
  '2A':'bg-violet-50 text-violet-700',
  '1A':'bg-amber-50 text-amber-700',
  CC:'bg-emerald-50 text-emerald-700',
};

function DBook({ provider, itemName, type }) {
  const { openRedirect } = useRedirect();
  const cls = type === 'bus' ? 'btn-buy btn-orange' : type === 'train' ? 'btn-buy btn-sky' : 'btn-buy';
  return (
    <motion.button
      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
      onClick={() => openRedirect(provider.url, provider.name, itemName, provider.price)}
      className={`${cls} text-xs px-3.5 py-1.5 inline-flex items-center gap-1`}
    >
      Book
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </motion.button>
  );
}

function InfoGrid({ rows }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 mb-5">
      {rows.map(({ icon, label, value }) => (
        <div key={label} className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3">
          <p className="text-base mb-0.5">{icon}</p>
          <p className="text-[10px] text-slate-400 uppercase font-black tracking-wide">{label}</p>
          <p className="text-xs text-slate-700 dark:text-slate-200 font-semibold mt-0.5 leading-snug">{value}</p>
        </div>
      ))}
    </div>
  );
}

function RouteBar({ item, type }) {
  const BG   = { flight: 'bg-indigo-50/60 dark:bg-indigo-900/20', bus: 'bg-amber-50/60 dark:bg-amber-900/20', train: 'bg-sky-50/60 dark:bg-sky-900/20' };
  const LINE = { flight: 'bg-indigo-200 dark:bg-indigo-700', bus: 'bg-amber-200 dark:bg-amber-700', train: 'bg-sky-200 dark:bg-sky-700' };
  const ICON = { flight: '✈️', bus: '🚌', train: '🚆' };
  return (
    <div className={`${BG[type]} rounded-2xl p-4 mb-5`}>
      <div className="flex items-center gap-3">
        <div className="text-center min-w-[56px]">
          <p className="text-2xl font-black text-slate-900 dark:text-white">{item.from?.time}</p>
          <p className="text-xs font-bold text-slate-500">{item.from?.code || item.from?.city}</p>
          {item.from?.code && <p className="text-[10px] text-slate-400">{item.from.city}</p>}
        </div>
        <div className="flex-1 flex flex-col items-center gap-1">
          <p className="text-xs text-slate-400 font-medium">{item.duration}</p>
          <div className="flex items-center gap-1 w-full">
            <div className={`flex-1 h-px ${LINE[type]}`} />
            <span className="text-lg">{ICON[type]}</span>
            <div className={`flex-1 h-px ${LINE[type]}`} />
          </div>
          {type === 'flight' && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.stops === 0 ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-amber-50 text-amber-700'}`}>
              {item.stops === 0 ? 'Non-stop' : `${item.stops} stop`}
            </span>
          )}
          {type === 'bus' && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">{item.busType}</span>
          )}
          {type === 'train' && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-sky-700">{item.trainType}</span>
          )}
        </div>
        <div className="text-center min-w-[56px]">
          <p className="text-2xl font-black text-slate-900 dark:text-white">{item.to?.time}</p>
          <p className="text-xs font-bold text-slate-500">{item.to?.code || item.to?.city}</p>
          {item.to?.code && <p className="text-[10px] text-slate-400">{item.to.city}</p>}
        </div>
      </div>
    </div>
  );
}

export default function DetailDrawer({ item, type, onClose }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const heading =
    type === 'flight' ? `${item.airline} · ${item.from?.city || ''} → ${item.to?.city || ''}` :
    type === 'bus'    ? `${item.operator} · ${item.from?.city || ''} → ${item.to?.city || ''}` :
                        `${item.trainName} · ${item.from?.city || ''} → ${item.to?.city || ''}`;

  const accentColor =
    type === 'flight' ? '#4f46e5' :
    type === 'bus'    ? '#d97706' : '#0284c7';

  return (
    <div className="fixed inset-0 z-50 flex">
      <motion.div className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} />

      <motion.div
        className="relative ml-auto w-full max-w-lg bg-white dark:bg-slate-900 h-full overflow-y-auto shadow-2xl flex flex-col"
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
      >
        {/* Sticky header */}
        <div className="sticky top-0 z-10 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-5 py-4 flex items-start justify-between gap-3 shrink-0">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-400 uppercase font-black tracking-wider mb-0.5">
              {type === 'flight' ? '✈️ Flight Details' : type === 'bus' ? '🚌 Bus Details' : '🚆 Train Details'}
            </p>
            <p className="font-black text-slate-900 dark:text-white text-sm truncate">{heading}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <WishlistButton type={type} item={item} />
            <button onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 flex-1 overflow-y-auto">
          {/* Price banner */}
          <div className="flex items-center justify-between mb-5 p-4 rounded-2xl"
            style={{ background: `linear-gradient(135deg, ${accentColor} 0%, #7c3aed 100%)` }}>
            <div>
              <p className="text-white/70 text-xs font-bold uppercase tracking-wide">
                {type === 'bus' ? 'Per Seat' : type === 'flight' ? 'Per Person' : 'Onwards'}
              </p>
              <p className="text-white text-3xl font-black">
                ₹{Number(item.price).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="text-right">
              {item.airline     && <p className="text-white font-black">{item.airline}</p>}
              {item.flightNumber && <p className="text-white/70 text-xs">{item.flightNumber}</p>}
              {item.operator    && <p className="text-white font-black">{item.operator}</p>}
              {item.busType     && <p className="text-white/70 text-xs">{item.busType}</p>}
              {item.trainName   && <p className="text-white font-black">{item.trainName}</p>}
              {item.trainNumber && <p className="text-white/70 text-xs">#{item.trainNumber}</p>}
            </div>
          </div>

          {/* Route */}
          <RouteBar item={item} type={type} />

          {/* Flight-specific */}
          {type === 'flight' && (
            <InfoGrid rows={[
              { icon: '🧳', label: 'Check-in Baggage', value: item.stops === 0 ? '15 kg included' : '20 kg included' },
              { icon: '💼', label: 'Cabin Baggage',    value: '7 kg included' },
              { icon: '🍽️', label: 'Meal',             value: (item.cabin === 'business' || item.cabin === 'first') ? 'Complimentary' : 'Paid onboard' },
              { icon: '🔄', label: 'Cancellation',     value: item.stops === 0 ? 'Non-refundable' : 'Partial refund' },
              { icon: '💺', label: 'Seat Selection',   value: 'Available at booking' },
              { icon: '⏱️', label: 'Flight Duration',  value: item.duration },
            ]} />
          )}

          {/* Bus-specific */}
          {type === 'bus' && (
            <>
              {(item.amenities || []).length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Amenities</p>
                  <div className="flex flex-wrap gap-2">
                    {item.amenities.map(a => (
                      <span key={a} className="text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1 rounded-full font-medium text-slate-600 dark:text-slate-300">
                        {AMENITY_ICONS[a] || ''} {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <InfoGrid rows={[
                { icon: '💺', label: 'Seats Available', value: `${item.seatsLeft} remaining` },
                { icon: '⭐', label: 'Rating',          value: `${item.rating} / 5.0` },
                { icon: '📍', label: 'Boarding Point',  value: `${item.from?.city} Bus Stand` },
                { icon: '🏁', label: 'Drop Point',      value: `${item.to?.city} Central` },
                { icon: '🔄', label: 'Cancellation',    value: 'Free up to 24h prior' },
                { icon: '⏱️', label: 'Total Duration',  value: item.duration },
              ]} />
            </>
          )}

          {/* Train-specific */}
          {type === 'train' && (
            <>
              {Object.values(item.classes || {}).length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2">Class Availability</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(item.classes).map(cls => (
                      <div key={cls.code} className={`text-center px-3 py-2 rounded-xl ${CLASS_COLORS[cls.code] || 'bg-slate-100 text-slate-600'}`}>
                        <p className="text-xs font-black">{cls.code}</p>
                        <p className="text-sm font-black">₹{cls.price.toLocaleString('en-IN')}</p>
                        <p className="text-[9px] opacity-70">{cls.available} left</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <InfoGrid rows={[
                { icon: '🔢', label: 'Train Number',    value: `#${item.trainNumber}` },
                { icon: '🚆', label: 'Train Type',      value: item.trainType },
                { icon: '📏', label: 'Est. Distance',   value: `~${Math.round(item.durationMinutes * 0.85)} km` },
                { icon: '📅', label: 'Booking Window',  value: 'Opens 120 days prior' },
                { icon: '⚡', label: 'Tatkal',          value: 'Available on IRCTC' },
                { icon: '⏱️', label: 'Total Duration',  value: item.duration },
              ]} />
              <div className="bg-sky-50 dark:bg-sky-900/20 border border-sky-100 dark:border-sky-800 rounded-xl p-3 mb-5">
                <p className="text-xs text-sky-700 dark:text-sky-300 leading-relaxed">
                  ℹ️ IRCTC has no public booking API. <strong>ixigo</strong> and <strong>ConfirmTkt</strong> open the same trains with your route pre-filled.
                </p>
              </div>
            </>
          )}

          {/* Providers */}
          <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-wider mb-3">
              {type === 'flight' ? 'Compare & Book on' : 'Search on'}
            </p>
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-3 space-y-0.5">
              {(item.providers || []).map((p, i) => (
                <div key={i} className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <div className="flex items-center gap-2.5">
                    {p.logo && <img src={p.logo} alt={p.name} className="w-5 h-5 object-contain rounded" onError={e => e.target.style.display = 'none'} />}
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{p.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-base font-black text-slate-900 dark:text-white">₹{Number(p.price).toLocaleString('en-IN')}</span>
                    <DBook provider={p} itemName={heading} type={type} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
