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
      className={`relative overflow-hidden ${style.cardBg} rounded-3xl p-5 sm:p-6 border ${style.border} shadow-card hover:shadow-lift transition-all duration-300 flex flex-col justify-between group cursor-pointer hover:-translate-y-1`}
    >
      <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${style.accentBar} opacity-80 group-hover:opacity-100 transition-opacity`} />

      <div>
        <div
          className={`w-14 h-14 rounded-2xl ${style.iconGradient} text-white ${style.iconShadow} ring-4 ${style.ringColor} flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}
        >
          <CategoryServiceIcon iconName={category.icon} className="w-7 h-7 sm:w-8 sm:h-8" />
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
