'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { PropertyListing } from '@/data/types';
import { Home, X, CheckCircle2, MapPin, Phone, IndianRupee, Maximize2 } from 'lucide-react';

interface PostPropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PROPERTY_TYPE_OPTIONS: {
  value: PropertyListing['propertyType'];
  defaultListingType: PropertyListing['listingType'];
  labelEn: string;
  labelTe: string;
  defaultImage: string;
}[] = [
  {
    value: 'residential',
    defaultListingType: 'rent',
    labelEn: 'House / Villa',
    labelTe: 'ఇల్లు / విల్లా',
    defaultImage: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=800',
  },
  {
    value: 'pg',
    defaultListingType: 'rent',
    labelEn: 'PG / Hostel',
    labelTe: 'పీజీ / హాస్టల్',
    defaultImage: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800',
  },
  {
    value: 'commercial',
    defaultListingType: 'rent',
    labelEn: 'Office / Shop Rental',
    labelTe: 'ఆఫీస్ / షాపు',
    defaultImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800',
  },
  {
    value: 'plot',
    defaultListingType: 'sale',
    labelEn: 'Plot / Land',
    labelTe: 'స్థలం / ప్లాట్',
    defaultImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800',
  },
  {
    value: 'lease',
    defaultListingType: 'lease',
    labelEn: 'Long-Term Lease',
    labelTe: 'లీజు ఆస్తి',
    defaultImage: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800',
  },
  {
    value: 'agricultural',
    defaultListingType: 'sale',
    labelEn: 'Agricultural Land',
    labelTe: 'వ్యవసాయ భూమి',
    defaultImage: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=800',
  },
];

export const PostPropertyModal: React.FC<PostPropertyModalProps> = ({ isOpen, onClose }) => {
  const { isTelugu } = useLanguage();
  const { villages, selectedVillageId } = useLocation();
  const { addProperty } = useMarketplace();

  const [title, setTitle] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyListing['propertyType']>('residential');
  const [listingType, setListingType] = useState<PropertyListing['listingType']>('rent');
  const [villageId, setVillageId] = useState<string>(
    selectedVillageId !== 'all' ? selectedVillageId : 'v_kaza'
  );
  const [price, setPrice] = useState('');
  const [size, setSize] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleCategoryChange = (val: PropertyListing['propertyType']) => {
    setPropertyType(val);
    const matched = PROPERTY_TYPE_OPTIONS.find((o) => o.value === val);
    if (matched) setListingType(matched.defaultListingType);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenVillage = villages.find((v) => v.id === villageId) || villages[0];
    const matchedOpt = PROPERTY_TYPE_OPTIONS.find((o) => o.value === propertyType);

    addProperty({
      title: title.trim(),
      teluguTitle: title.trim(),
      villageId: chosenVillage.id,
      villageName: chosenVillage.name,
      villageTelugu: chosenVillage.teluguName,
      propertyType,
      listingType,
      price: price.trim() || 'Contact Owner',
      size: size.trim() || 'Standard Plot',
      image:
        matchedOpt?.defaultImage ||
        'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=800',
      ownerName: ownerName.trim() || 'Direct Owner',
      ownerPhone: ownerPhone.trim(),
      amenities: ['Zero Brokerage', 'Direct Owner Contact', 'Local Verified'],
      description:
        description.trim() ||
        'Available directly from owner with clear documents and instant inspection.',
      isFeatured: true,
    });

    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setTitle('');
    setPrice('');
    setSize('');
    setOwnerName('');
    setOwnerPhone('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col">
        {/* Sticky Header with High-Contrast Mobile Close X */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-5 py-4 bg-white/95 backdrop-blur-md border-b border-slate-100 rounded-t-3xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Home className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-black text-slate-900 truncate">
                {isTelugu ? 'ఉచితంగా ప్రాపర్టీ పోస్ట్ చేయండి' : 'Post Local Property Free'}
              </h3>
              <p className="text-[11px] font-semibold text-slate-500 truncate">
                {isTelugu ? 'జీరో బ్రోకరేజ్ • డైరెక్ట్ ఓనర్ లిస్టింగ్' : 'Zero Brokerage • Direct Owner Listing'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-700 hover:text-rose-600 flex items-center justify-center transition-colors shrink-0 border border-slate-200"
          >
            <X className="w-5 h-5 stroke-[2.5px]" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h4 className="text-xl font-black text-slate-900">
              {isTelugu ? 'ప్రాపర్టీ లైవ్ అయింది!' : 'Property Listed Successfully!'}
            </h4>
            <p className="text-xs sm:text-sm text-slate-600">
              {isTelugu
                ? 'మీ ఆస్తి వివరాలు ఏ టు జెడ్ సర్వీసెస్ ప్రాపర్టీ విభాగంలో కనిపిస్తాయి.'
                : 'Your property listing is now live in the A to Z Services Properties directory for local renters and buyers.'}
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="w-full py-3.5 rounded-2xl bg-primary text-white font-black text-sm shadow-sm"
            >
              {isTelugu ? 'సరే, మూసివేయి' : 'Done'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Property Category & Listing Purpose */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                  {isTelugu ? 'ఆస్తి రకం' : 'Property Category'}
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => handleCategoryChange(e.target.value as PropertyListing['propertyType'])}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-primary"
                >
                  {PROPERTY_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isTelugu ? opt.labelTe : opt.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                  {isTelugu ? 'లిస్టింగ్ రకం' : 'Purpose'}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['rent', 'sale', 'lease'] as const).map((lt) => (
                    <button
                      key={lt}
                      type="button"
                      onClick={() => setListingType(lt)}
                      className={`py-2.5 rounded-xl text-xs font-black capitalize border transition-all ${
                        listingType === lt
                          ? 'bg-secondary text-white border-secondary shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {lt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                {isTelugu ? 'ప్రాపర్టీ టైటిల్' : 'Property Title'}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 2BHK Independent House Near Main Road"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1 mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  <span>{isTelugu ? 'ప్రాంతం' : 'Local Area'}</span>
                </label>
                <select
                  value={villageId}
                  onChange={(e) => setVillageId(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-primary"
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {isTelugu ? v.teluguName : v.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1 mb-1.5">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isTelugu ? 'అద్దె / ధర' : 'Rent / Price'}</span>
                </label>
                <input
                  type="text"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. ₹8,500 / month or ₹45 Lakhs"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1 mb-1.5">
                  <Maximize2 className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{isTelugu ? 'విస్తీర్ణం / వివరాలు' : 'Area / Size'}</span>
                </label>
                <input
                  type="text"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="e.g. 1,100 Sq.Ft / 200 Sq.Yds"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1 mb-1.5">
                  <Phone className="w-3.5 h-3.5 text-primary" />
                  <span>{isTelugu ? 'ఓనర్ మొబైల్' : 'Owner Phone'}</span>
                </label>
                <input
                  type="tel"
                  required
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder="9848xxxxxx"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                {isTelugu ? 'ఓనర్ పేరు' : 'Owner Full Name'}
              </label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Enter property owner name"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold text-slate-700 block mb-1.5">
                {isTelugu ? 'అదనపు వివరాలు' : 'Description & Highlights'}
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mention borewell water, parking, near main road or Vastu details..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-primary resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-secondary to-emerald-600 text-white font-black text-sm shadow-md hover:shadow-lg transition-all"
            >
              {isTelugu ? 'ఉచితంగా పోస్ట్ చేయండి' : 'Publish Property Free →'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
