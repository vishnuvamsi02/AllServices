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
          className={`w-14 h-14 sm:w-16 sm:h-16 rounded-[20px] ${style.iconGradient} border border-slate-100 ${style.iconShadow} ring-4 ${style.ringColor} flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}
        >
          <CategoryServiceIcon iconName={category.icon} className="w-10 h-10 sm:w-11 sm:h-11" />
        </div>

        <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-4 tracking-tight group-hover:text-primary transition-colors">
          {name}
        </h3>

        <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
          {desc}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100/90 flex items-center justify-end text-xs">
        <div className="text-primary font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
          <span>{isTelugu ? 'చూడండి' : 'Explore'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </Link>
  );
};
