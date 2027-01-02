'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { HomeMode } from '@/data/types';
import { useLanguage } from '@/context/LanguageContext';
import { useLocation } from '@/context/LocationContext';
import { useMarketplace } from '@/context/MarketplaceContext';
import { MOCK_CATEGORIES } from '@/data/mockData';
import { HeroSection, LaunchSearchSection } from '@/components/home/HeroSection';
import { TopPromotionsCarousel } from '@/components/home/TopPromotionsCarousel';
import { MonthlyRewardProgressWidget } from '@/components/home/MonthlyRewardProgressWidget';
import { SpecialOffersBanner } from '@/components/offers/SpecialOffersBanner';
import { ExploreServicesSection } from '@/components/home/ExploreServicesSection';
import { TopCategoriesGrid } from '@/components/home/TopCategoriesGrid';
import { MarketBrandPromoCard } from '@/components/home/MarketBrandPromoCard';
import { PropertiesSectionView } from '@/components/home/PropertiesSectionView';
import { FeaturedProviders } from '@/components/home/FeaturedProviders';
import { LocalBusinesses } from '@/components/home/LocalBusinesses';
import { MarketingValuePropsSection } from '@/components/home/MarketingValuePropsSection';
import { TraditionalVsAppSection } from '@/components/home/TraditionalVsAppSection';
import { SocialMediaCommunitySection } from '@/components/home/SocialMediaCommunitySection';
import { SocialChannelsSection } from '@/components/home/SocialChannelsSection';
import { HowItWorksSection } from '@/components/home/HowItWorksSection';
import { BusinessGrowthSection } from '@/components/home/BusinessGrowthSection';
import { RegisterCTASection } from '@/components/home/RegisterCTASection';
import { PostPropertyModal } from '@/components/common/PostPropertyModal';
import { ProviderCard } from '@/components/cards/ProviderCard';
import { PropertyCard } from '@/components/cards/PropertyCard';
import { Search, ArrowRight, X } from 'lucide-react';

export default function HomePage() {
  const { isTelugu } = useLanguage();
  const { selectedVillageId, selectedVillage } = useLocation();
  const { providers, properties } = useMarketplace();

  const [mode, setMode] = useState<HomeMode>('services');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPostPropertyModal, setShowPostPropertyModal] = useState(false);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const searchMatches = useMemo(() => {
    if (!trimmedQuery) {
      return { matchingProviders: [], matchingCategories: [], matchingProperties: [] };
    }

    const matchingProviders = providers.filter((p) => {
      if (selectedVillageId !== 'all') {
        const coversArea =
          p.villageId === selectedVillageId ||
          (selectedVillage &&
            Array.isArray(p.serviceAreas) &&
            p.serviceAreas.some(
              (a) => a.trim().toLowerCase() === selectedVillage.name.toLowerCase()
            ));
        if (!coversArea) return false;
      }
      return (
        p.name.toLowerCase().includes(trimmedQuery) ||
        p.teluguName.toLowerCase().includes(trimmedQuery) ||
        p.category.toLowerCase().includes(trimmedQuery) ||
        p.services.some((s) => s.name.toLowerCase().includes(trimmedQuery))
      );
    });

    const matchingCategories = MOCK_CATEGORIES.filter(
      (c) =>
        c.name.toLowerCase().includes(trimmedQuery) ||
        c.teluguName.toLowerCase().includes(trimmedQuery) ||
        c.popularServices.some((s) => s.toLowerCase().includes(trimmedQuery))
    );

    const matchingProperties = properties.filter((p) => {
      if (selectedVillageId !== 'all' && p.villageId !== selectedVillageId) return false;
      return (
        p.title.toLowerCase().includes(trimmedQuery) ||
        p.teluguTitle.toLowerCase().includes(trimmedQuery) ||
        p.propertyType.toLowerCase().includes(trimmedQuery) ||
        p.listingType.toLowerCase().includes(trimmedQuery) ||
        p.villageName.toLowerCase().includes(trimmedQuery)
      );
    });

    return { matchingProviders, matchingCategories, matchingProperties };
  }, [trimmedQuery, providers, properties, selectedVillageId]);

  return (
    <div>
      {/* Top Bar + Welcome Greeting */}
      <HeroSection mode={mode} onModeChange={setMode} />

      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        {/* 1. Rewards Section Card */}
        <MonthlyRewardProgressWidget />

        {/* Dynamic Targeted Special Offers & Discounts */}
        <SpecialOffersBanner compact />

        {/* 2. Ads Section */}
        <TopPromotionsCarousel />

        {/* 3. Search Bar Section */}
        <LaunchSearchSection
          mode={mode}
          onModeChange={setMode}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* 4. Search Results / Output Cards Section */}
        {trimmedQuery && (
          <section className="my-6 bg-white rounded-3xl p-5 sm:p-7 border border-primary/25 shadow-card animate-in fade-in duration-200 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-primary" />
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  {isTelugu ? `"${searchQuery}" ఫలితాలు` : `Search Results for "${searchQuery}"`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
                <span>{isTelugu ? 'క్లియర్' : 'Clear'}</span>
              </button>
            </div>

            {mode === 'properties' ? (
              searchMatches.matchingProperties.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {searchMatches.matchingProperties.map((prop) => (
                    <PropertyCard key={prop.id} property={prop} />
                  ))}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-slate-500 text-center py-6">
                  {isTelugu
                    ? 'ఈ పేరుతో ఆస్తులు కనుగొనబడలేదు. దయచేసి వేరే పదంతో వెతకండి.'
                    : 'No matching properties in this area. Try another keyword or clear filters.'}
                </p>
              )
            ) : (
              <div className="space-y-5">
                {searchMatches.matchingCategories.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {searchMatches.matchingCategories.slice(0, 6).map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/services?cat=${cat.slug}`}
                        className="btn-cta-glow inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-primary/10 hover:bg-primary text-primary hover:text-white text-xs font-extrabold transition-colors"
                      >
                        <span>{isTelugu ? cat.teluguName : cat.name}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ))}
                  </div>
                )}

                {searchMatches.matchingProviders.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {searchMatches.matchingProviders.map((prov) => (
                      <ProviderCard key={prov.id} provider={prov} />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs sm:text-sm text-slate-500 text-center py-4">
                    {isTelugu
                      ? 'సరిపోయే సేవా నిపుణులు లభించలేదు.'
                      : 'No matching local experts in this area right now.'}
                  </p>
                )}
              </div>
            )}
          </section>
        )}

        {/* Primary Output Cards Section Based on Active Mode */}
        {mode === 'services' ? (
          <>
            <ExploreServicesSection />
            <TopCategoriesGrid />
            <MarketBrandPromoCard />
            <FeaturedProviders />
            <MarketingValuePropsSection />
            <TraditionalVsAppSection />
            <LocalBusinesses />
          </>
        ) : (
          <PropertiesSectionView onOpenPostProperty={() => setShowPostPropertyModal(true)} />
        )}

        <HowItWorksSection />
        <BusinessGrowthSection />
        <SocialMediaCommunitySection />
        <SocialChannelsSection />
        <RegisterCTASection />
      </div>

      <PostPropertyModal
        isOpen={showPostPropertyModal}
        onClose={() => setShowPostPropertyModal(false)}
      />
    </div>
  );
}
