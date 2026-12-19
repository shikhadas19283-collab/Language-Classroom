import { MapPin, Phone, Mail, MessageCircle, Facebook, Youtube } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useApp } from '../lib/AppContext';
import { useSettings } from '../lib/hooks';
import { INSTITUTE, phoneToDial } from '../lib/constants';
import { DEFAULT_SITE_SETTINGS, useSiteSettings } from '../lib/siteSettings';

const pinIcon = L.divIcon({
  className: '',
  html: `<svg width="34" height="46" viewBox="0 0 34 46" xmlns="http://www.w3.org/2000/svg"><path d="M17 0C7.6 0 0 7.6 0 17c0 12.7 17 29 17 29s17-16.3 17-29C34 7.6 26.4 0 17 0z" fill="#294898"/><circle cx="17" cy="16.5" r="6.5" fill="#7D9CE0"/></svg>`,
  iconSize: [34, 46],
  iconAnchor: [17, 46],
  popupAnchor: [0, -46],
});

export default function ContactSection() {
  const { t } = useApp();
  const { settings: mapSettings, loading } = useSettings();
  const { settings: siteSettings } = useSiteSettings();
  const site = siteSettings ?? DEFAULT_SITE_SETTINGS;

  const lat = mapSettings?.map_lat ?? INSTITUTE.lat;
  const lng = mapSettings?.map_lng ?? INSTITUTE.lng;

  const whatsappLink = `https://wa.me/${site.whatsapp.replace(/[^0-9]/g, '')}`;

  return (
    <section id="contact" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            {t('contactTitle')}
          </h2>
          <p className="mt-3 text-slate-600">{t('contactSub')}</p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Contact cards */}
          <div className="lg:col-span-2 space-y-4">
            <div className="p-5 rounded-2xl bg-blue-50 border border-blue-100">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <MapPin className="h-5 w-5 text-[#294898]" />
                {t('campusAddress')}
              </div>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {site.address}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {t('plusCode')}: {site.plusCode}
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm font-semibold text-[#294898] hover:underline"
              >
                {t('openMap')} →
              </a>
            </div>

            {[site.phone1, site.phone2].map((p) => (
              <div
                key={p}
                className="p-5 rounded-2xl border border-slate-200 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-[#294898]" />
                  <span className="font-bold text-slate-900">{p}</span>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`tel:${phoneToDial(p)}`}
                    className="px-3 py-2 rounded-lg bg-[#294898] text-white text-xs font-bold hover:bg-[#1d3570] transition-colors"
                  >
                    {t('callNow')}
                  </a>
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-lg bg-green-600 text-white text-xs font-bold hover:bg-green-700 transition-colors flex items-center gap-1"
                    aria-label="WhatsApp chat"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    {t('whatsapp')}
                  </a>
                </div>
              </div>
            ))}

            <a
              href={`mailto:${site.email}`}
              className="block p-5 rounded-2xl border border-slate-200 hover:border-[#294898] transition-colors"
            >
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-[#294898]" />
                <div>
                  <div className="font-bold text-slate-900">{t('emailUs')}</div>
                  <div className="text-sm text-slate-600">{site.email}</div>
                </div>
              </div>
            </a>

            <div className="grid grid-cols-2 gap-4">
              <a
                href={site.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-5 rounded-2xl bg-red-600 hover:bg-red-700 text-white transition-colors flex items-center gap-3"
              >
                <Youtube className="h-6 w-6" />
                <span className="font-bold text-sm leading-snug">YouTube Channel</span>
              </a>
              <a
                href={site.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-5 rounded-2xl bg-[#1877F2] hover:bg-[#0f5cc4] text-white transition-colors flex items-center gap-3"
              >
                <Facebook className="h-6 w-6" />
                <span className="font-bold text-sm leading-snug">Facebook Page</span>
              </a>
            </div>
          </div>

          {/* Map */}
          <div className="lg:col-span-3 rounded-2xl overflow-hidden border border-slate-200 shadow-sm min-h-[380px]">
            {loading ? (
              <div className="h-full flex items-center justify-center text-slate-500 bg-slate-50">
                {t('loading')}
              </div>
            ) : (
              <MapContainer
                center={[lat, lng]}
                zoom={16}
                scrollWheelZoom={false}
                className="h-full w-full"
                style={{ height: '100%', minHeight: 380 }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[lat, lng]} icon={pinIcon}>
                  <Popup>
                    <strong>Language Classroom</strong>
                    <br />
                    East Medda, Brahmanbaria
                  </Popup>
                </Marker>
              </MapContainer>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
