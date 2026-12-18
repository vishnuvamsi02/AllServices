'use client';

import React from 'react';
import { ServiceCategory } from '@/data/types';
import { useLanguage } from '@/context/LanguageContext';
import { CategoryServiceIcon, getCategoryStyle } from '../common/CategoryServiceIcon';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const CategoryCard: React.FC<{ category: ServiceCategory }> = ({ category }) => {
  const { isTelugu } = useLanguage();
  const style = getCategoryStyle(category.icon);

  const name = isTelugu ? category.teluguName : category.name;
  const desc = isTelugu ? category.teluguDescription : category.description;

  return (
    <Link
      href={`/services?cat=${category.slug}`}
      className={`category-card-smooth relative overflow-hidden ${style.cardBg} rounded-3xl p-5 sm:p-6 border ${style.border} shadow-card hover:shadow-xl hover:border-primary/40 flex flex-col justify-between group cursor-pointer`}
    >
      <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${style.accentBar} opacity-75 group-hover:opacity-100 transition-opacity duration-300`} />

      <div>
        <div
          className={`category-icon-smooth icon-3d-pedestal w-14 h-14 sm:w-16 sm:h-16 rounded-2xl ${style.iconGradient} text-white ${style.iconShadow} ring-4 ${style.ringColor} flex items-center justify-center`}
        >
          <CategoryServiceIcon iconName={category.icon} className="category-svg-smooth w-8 h-8 sm:w-9 sm:h-9 relative z-10 drop-shadow-[0_3px_4px_rgba(0,0,0,0.28)]" />
        </div>

        <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-4 tracking-tight group-hover:text-primary transition-colors">
          {name}
        </h3>

        <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
          {desc}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100/90 flex items-center justify-between text-xs">
        <span className={`font-bold px-2.5 py-1 rounded-full ${style.pillBg}`}>
          {category.popularServices[0] || (isTelugu ? 'వేగవంతమైన సేవ' : 'Fast Service')}
        </span>
        <div className="text-primary font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
          <span>{isTelugu ? 'చూడండి' : 'Explore'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  );
};
