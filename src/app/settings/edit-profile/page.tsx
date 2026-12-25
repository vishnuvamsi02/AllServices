'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { MOCK_CATEGORIES } from '@/data/mockData';
import { calculateProviderProfileCompletion } from '@/lib/providers/profileCompletion';
import { ArrowLeft, User, Mail, Phone, MapPin, Camera, Check, ShieldCheck } from 'lucide-react';

export default function EditProfilePage() {
  const router = useRouter();
  const { isTelugu } = useLanguage();
  const { currentUser, role, updateSessionUser } = useAuth();
  const { villages } = useLocation();
  const { providers, updateProviderProfile, showToast } = useMarketplace();

  const isProvider = role === 'provider';
  const myProvider = isProvider
    ? providers.find((p) => p.id === currentUser?.id) || null
    : null;

  const [name, setName] = useState(myProvider?.name || currentUser?.name || '');
  const [email, setEmail] = useState(myProvider?.email || currentUser?.email || '');
  const [callingCode, setCallingCode] = useState(myProvider?.callingCountryCode || '+91');
  const [phone, setPhone] = useState(myProvider?.phone || currentUser?.phone || '');
  const [waSameAsCalling, setWaSameAsCalling] = useState(
    myProvider?.whatsappSameAsCalling ?? (myProvider?.whatsapp === myProvider?.phone)
  );
  const [waCode, setWaCode] = useState(myProvider?.whatsappCountryCode || '+91');
  const [whatsapp, setWhatsapp] = useState(myProvider?.whatsapp || '');
  const [villageId, setVillageId] = useState(myProvider?.villageId || currentUser?.villageId || 'v_kaza');
  const [avatarUrl, setAvatarUrl] = useState(myProvider?.avatar || '');
  const [category, setCategory] = useState(myProvider?.category || 'Electricians');
  const [subcategory, setSubcategory] = useState(myProvider?.subcategory || '');
  const [expYears, setExpYears] = useState(
    myProvider && typeof myProvider.experienceYears === 'number' ? String(myProvider.experienceYears) : ''
  );
  const [about, setAbout] = useState(myProvider?.about || '');
  const [address, setAddress] = useState(myProvider?.address || '');
  const [city, setCity] = useState(myProvider?.city || myProvider?.villageName || currentUser?.villageName || '');
  const [stateName, setStateName] = useState(myProvider?.state || '');
  const [pincode, setPincode] = useState(myProvider?.pincode || '');
  const [serviceAreas, setServiceAreas] = useState(
    (myProvider?.serviceAreas && myProvider.serviceAreas.length > 0
      ? myProvider.serviceAreas
      : []
    ).join(', ')
  );
  const [workingDays, setWorkingDays] = useState<string[]>(myProvider?.workingDays || []);
  const [workingHours, setWorkingHours] = useState(myProvider?.workingHours || '');
  const [gallery, setGallery] = useState((myProvider?.gallery || []).join('\n'));
  const [certifications, setCertifications] = useState((myProvider?.certifications || []).join(', '));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (myProvider) {
      setName(myProvider.name || currentUser?.name || '');
      setEmail(myProvider.email || currentUser?.email || '');
      setCallingCode(myProvider.callingCountryCode || '+91');
      setPhone(myProvider.phone || currentUser?.phone || '');
      const same = myProvider.whatsappSameAsCalling ?? (myProvider.whatsapp === myProvider.phone);
      setWaSameAsCalling(same);
      setWaCode(myProvider.whatsappCountryCode || '+91');
      setWhatsapp(myProvider.whatsapp || '');
      setVillageId(myProvider.villageId || currentUser?.villageId || 'v_kaza');
      setAvatarUrl(myProvider.avatar || '');
      setCategory(myProvider.category || 'Electricians');
      setSubcategory(myProvider.subcategory || '');
      setExpYears(String(myProvider.experienceYears ?? 5));
      setAbout(myProvider.about || '');
      setAddress(myProvider.address || '');
      setCity(myProvider.city || myProvider.villageName || '');
      setStateName(myProvider.state || 'Andhra Pradesh');
      setPincode(myProvider.pincode || '');
      setServiceAreas(
        (myProvider.serviceAreas && myProvider.serviceAreas.length > 0
          ? myProvider.serviceAreas
          : myProvider.villageName
          ? [myProvider.villageName]
          : []
        ).join(', ')
      );
      setWorkingDays(
        myProvider.workingDays && myProvider.workingDays.length > 0
          ? myProvider.workingDays
          : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
      );
      setWorkingHours(myProvider.workingHours || '8:00 AM - 8:00 PM');
      setGallery((myProvider.gallery || []).join('\n'));
      setCertifications((myProvider.certifications || []).join(', '));
    } else if (currentUser) {
      setName(currentUser.name || '');
      setEmail(currentUser.email || '');
      setPhone(currentUser.phone || '');
      setVillageId(currentUser.villageId || 'v_kaza');
      setCity(currentUser.villageName || '');
    }
  }, [myProvider?.id, currentUser?.id]);

  const liveCompletion = isProvider
    ? calculateProviderProfileCompletion({
        ...(myProvider || {}),
        name,
        avatar: avatarUrl,
        category,
        subcategory,
        email,
        callingCountryCode: callingCode,
        phone,
        whatsappSameAsCalling: waSameAsCalling,
        whatsappCountryCode: waSameAsCalling ? callingCode : waCode,
        whatsapp: waSameAsCalling ? phone : whatsapp,
        address,
        city,
        state: stateName,
        pincode,
        serviceAreas: serviceAreas
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        workingDays,
        workingHours,
        experienceYears: Number(expYears) || 0,
        about,
        gallery: gallery
          .split(/\r?\n|,/)
          .map((u) => u.trim())
          .filter((u) => u.startsWith('http')),
        certifications: certifications
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
      })
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const profileRes = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          villageId,
          address: address.trim(),
        }),
      });
      const profileData = await profileRes.json().catch(() => ({}));
      if (profileRes.ok && profileData.user) {
        updateSessionUser(profileData.user);
      }

      if (isProvider && myProvider) {
        const cleanCall = phone.replace(/\D/g, '').slice(-15);
        const cleanWa = waSameAsCalling ? cleanCall : whatsapp.replace(/\D/g, '').slice(-15);
        updateProviderProfile(myProvider.id, {
          name: name.trim() || myProvider.name,
          avatar: avatarUrl.trim() || myProvider.avatar,
          category: category.trim() || myProvider.category,
          subcategory: subcategory.trim(),
          email: email.trim(),
          callingCountryCode: callingCode,
          ...(cleanCall.length >= 7 ? { phone: cleanCall } : {}),
          whatsappSameAsCalling: waSameAsCalling,
          whatsappCountryCode: waSameAsCalling ? callingCode : waCode,
          ...(cleanWa.length >= 7 ? { whatsapp: cleanWa } : {}),
          address: address.trim(),
          city: city.trim(),
          state: stateName.trim(),
          pincode: pincode.trim(),
          serviceAreas: serviceAreas
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          workingDays,
          workingHours: workingHours.trim() || myProvider.workingHours,
          experienceYears: Math.max(0, Math.min(60, Math.round(Number(expYears) || 0))),
          about: about.trim() || myProvider.about,
          gallery: gallery
            .split(/\r?\n|,/)
            .map((u) => u.trim())
            .filter((u) => u.startsWith('http')),
          certifications: certifications
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean),
        });
      } else if (profileRes.ok) {
        showToast(
          'success',
          isTelugu ? 'విజయవంతం' : 'Profile Updated',
          isTelugu ? 'మీ ప్రొఫైల్ విజయవంతంగా నవీకరించబడింది!' : 'Your profile details have been saved successfully.'
        );
        router.back();
      } else {
        showToast('error', 'Save Failed', profileData.error || 'Could not save profile changes.');
      }
    } catch {
      showToast('error', 'Save Failed', 'Network error while saving profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-surface-bg pb-12">
      {/* Mobile App Header */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 py-3.5 flex items-center justify-between shadow-xs">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
          title="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
          {isTelugu ? 'ప్రొఫైల్ సవరించండి' : 'Edit Profile'}
        </h1>
        <div className="w-9" />
      </div>

      <div className={`${isProvider ? 'max-w-3xl' : 'max-w-md'} mx-auto px-4 py-6 space-y-6`}>
        {/* Avatar Section */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#20295B] to-[#3B4C9B] text-white flex items-center justify-center font-black text-3xl shadow-lg border-4 border-white overflow-hidden">
              {avatarUrl && avatarUrl.startsWith('http') ? (
                <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
              ) : (
                (name || 'U').charAt(0).toUpperCase()
              )}
            </div>
            <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-md">
              <Camera className="w-4 h-4" />
            </div>
          </div>
          <p className="text-sm font-black text-slate-900 mt-2">{name || currentUser?.name || 'User'}</p>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {role.replace('_', ' ')}
          </span>
        </div>

        {/* Provider Profile Completion Card */}
        {isProvider && liveCompletion && (
          <div className="rounded-3xl bg-gradient-to-br from-[#FFFDF5] via-white to-[#F4FAF7] border-2 border-amber-200/85 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-black uppercase tracking-wider text-amber-900 bg-amber-100 px-3 py-1 rounded-full">
                Profile Completion: {liveCompletion.percentage}%
              </span>
              <span className="text-xs font-bold text-slate-700">{liveCompletion.reminderMessage}</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-200/80 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  liveCompletion.percentage === 100
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500'
                }`}
                style={{ width: `${liveCompletion.percentage}%` }}
              />
            </div>
            {liveCompletion.missingMandatory.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {liveCompletion.missingMandatory.map((m) => (
                  <span
                    key={m.key}
                    className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold"
                  >
                    * {m.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-card space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={isProvider ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isProvider ? 'Provider / Business Name *' : isTelugu ? 'పూర్తి పేరు' : 'Full Name'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/10 text-sm font-semibold text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isTelugu ? 'ఈమెయిల్ చిరునామా' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required={!isProvider}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/10 text-sm font-semibold text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isProvider ? 'Calling Number *' : isTelugu ? 'మొబైల్ నంబర్' : 'Mobile Number'}
              </label>
              <div className="flex gap-2">
                {isProvider && (
                  <select
                    value={callingCode}
                    onChange={(e) => setCallingCode(e.target.value)}
                    className="h-11 px-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                  >
                    <option value="+91">+91</option>
                    <option value="+1">+1</option>
                    <option value="+971">+971</option>
                  </select>
                )}
                <div className="relative flex-1">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/10 text-sm font-semibold text-slate-900"
                  />
                </div>
              </div>
            </div>

            {isProvider && (
              <>
                <div className="sm:col-span-2 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      Is your WhatsApp number the same as your calling number?
                    </span>
                    <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 text-xs font-black">
                      <button
                        type="button"
                        onClick={() => setWaSameAsCalling(true)}
                        className={`px-3 py-1 rounded-lg ${waSameAsCalling ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setWaSameAsCalling(false)}
                        className={`px-3 py-1 rounded-lg ${!waSameAsCalling ? 'bg-slate-900 text-white' : 'text-slate-600'}`}
                      >
                        No
                      </button>
                    </div>
                  </div>
                  {!waSameAsCalling && (
                    <div className="flex gap-2">
                      <select
                        value={waCode}
                        onChange={(e) => setWaCode(e.target.value)}
                        className="h-11 px-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
                      >
                        <option value="+91">+91</option>
                        <option value="+1">+1</option>
                        <option value="+971">+971</option>
                      </select>
                      <input
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="Separate WhatsApp number"
                        className="flex-1 h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-900"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                  >
                    {MOCK_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Subcategory (Optional)
                  </label>
                  <input
                    type="text"
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    placeholder="e.g., House Wiring, Inverter"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Experience (Years) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={expYears}
                    onChange={(e) => setExpYears(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Business Hours / Timings *
                  </label>
                  <input
                    type="text"
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                    placeholder="8:00 AM - 8:00 PM"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Business Description *
                  </label>
                  <textarea
                    rows={2}
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Profile Photo / Logo URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-900"
                  />
                </div>
              </>
            )}

            <div className={isProvider ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isTelugu ? 'స్థానిక ప్రాంతం' : 'Local Hub'}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <select
                  value={villageId}
                  onChange={(e) => setVillageId(e.target.value)}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/10 text-sm font-semibold text-slate-900 bg-white"
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {isTelugu ? v.teluguName : v.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={isProvider ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isProvider ? 'Complete Business Address *' : isTelugu ? 'చిరునామా' : 'Address'}
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shop / Door No, Street, Landmark"
                className="w-full p-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/10 text-sm font-semibold text-slate-900"
              />
            </div>

            {isProvider && (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    City / Town *
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    State *
                  </label>
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="522503"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Service Areas Covered *
                  </label>
                  <input
                    type="text"
                    value={serviceAreas}
                    onChange={(e) => setServiceAreas(e.target.value)}
                    placeholder="Kaza, Mangalagiri"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Working Days *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                      const active = workingDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() =>
                            setWorkingDays((prev) =>
                              prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
                            )
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-black border ${
                            active
                              ? 'bg-[#0F172A] text-amber-300 border-[#0F172A]'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Portfolio / Work Sample Image URLs (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={gallery}
                    onChange={(e) => setGallery(e.target.value)}
                    placeholder="One image URL per line (https://...)"
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Certifications &amp; Licenses (Optional)
                  </label>
                  <input
                    type="text"
                    value={certifications}
                    onChange={(e) => setCertifications(e.target.value)}
                    placeholder="Licensed Wireman, ISO Certified"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-900"
                  />
                </div>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full py-3.5 bg-gradient-to-r from-primary to-indigo-700 hover:from-primary-hover hover:to-indigo-800 text-white text-sm font-black rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-70"
          >
            <Check className="w-4 h-4" />
            <span>
              {isSaving
                ? isTelugu
                  ? 'సేవ్ అవుతోంది...'
                  : 'Saving...'
                : isTelugu
                ? 'మార్పులు సేవ్ చేయండి'
                : 'Save Changes'}
            </span>
          </button>

          <p className="text-[11px] text-center text-slate-400 flex items-center justify-center gap-1 font-semibold pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {isTelugu ? 'మీ వివరాలు సురక్షితంగా ఉంటాయి' : 'Your account data is encrypted and private'}
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}
