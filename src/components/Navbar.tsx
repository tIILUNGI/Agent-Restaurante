import React from 'react';
import { MessageCircle, FileText, Globe, Utensils, CalendarCheck, CloudSun, Sparkles } from 'lucide-react';
import { WeatherData } from '../types';

interface NavbarProps {
  activeTab: 'chat' | 'rag' | 'angola' | 'menu' | 'reservations';
  setActiveTab: (tab: 'chat' | 'rag' | 'angola' | 'menu' | 'reservations') => void;
  weather: WeatherData | null;
  documentCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  weather,
  documentCount
}) => {
  return (
    <header className="bg-white border-b border-stone-200 text-stone-900 sticky top-0 z-50 shadow-sm backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 space-y-2.5">
        
        {/* Top Header Row: Brand Logo, Name, Badge, Weather */}
        <div className="flex items-center justify-between gap-3">
          
          {/* Logo & Brand Details */}
          <div className="flex items-center space-x-2.5 sm:space-x-3 min-w-0">
            <div className="bg-[#E05A00] p-2 sm:p-2.5 rounded-xl text-white shadow-sm shrink-0 flex items-center justify-center">
              <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            
            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
                <span className="font-extrabold text-sm sm:text-lg text-stone-900 tracking-tight whitespace-nowrap">
                  Pense Lógico Sabores 🇦🇴
                </span>
                <span className="text-[10px] sm:text-[11px] font-mono bg-amber-100 text-[#E05A00] border border-amber-200 px-2 py-0.5 rounded-full font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#E05A00]" /> Challenge ONE 🇦🇴
                </span>
              </div>
              
              <p className="text-[11px] sm:text-xs text-stone-500 font-sans hidden sm:block truncate max-w-xs md:max-w-md lg:max-w-none mt-0.5">
                Restaurante & Supermercado Gourmet em Luanda • Kwanzas (AOA)
              </p>
            </div>
          </div>

          {/* Live Weather Widget (Desktop) */}
          {weather && (
            <div className="hidden lg:flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-xs text-stone-700 shrink-0 whitespace-nowrap">
              <CloudSun className="w-4 h-4 text-[#E05A00] shrink-0" />
              <div>
                <span className="font-bold text-stone-900">{weather.city}: </span>
                <span className="text-[#E05A00] font-mono font-extrabold">{weather.temperature}°C</span>
                <span className="text-stone-500 ml-1">({weather.condition})</span>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Tabs Bar (Scrollable on small screens, row on larger) */}
        <nav className="flex items-center justify-start md:justify-center overflow-x-auto gap-1 sm:gap-2 pt-2 border-t border-stone-100 scrollbar-none font-mono">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'chat'
                ? 'bg-[#E05A00] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-200/60 bg-stone-50/50'
            }`}
          >
            <MessageCircle className="w-4 h-4" />
            <span>Atendimento</span>
          </button>

          <button
            onClick={() => setActiveTab('rag')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 relative ${
              activeTab === 'rag'
                ? 'bg-[#E05A00] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-200/60 bg-stone-50/50'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Base RAG</span>
            {documentCount > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                activeTab === 'rag' ? 'bg-white text-[#E05A00]' : 'bg-[#E05A00] text-white'
              }`}>
                {documentCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('angola')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'angola'
                ? 'bg-[#E05A00] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-200/60 bg-stone-50/50'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Culinária 🇦🇴</span>
          </button>

          <button
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'menu'
                ? 'bg-[#E05A00] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-200/60 bg-stone-50/50'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>Cardápio AOA</span>
          </button>

          <button
            onClick={() => setActiveTab('reservations')}
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'reservations'
                ? 'bg-[#E05A00] text-white shadow-sm'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-200/60 bg-stone-50/50'
            }`}
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Reservas Luanda</span>
          </button>
        </nav>

      </div>
    </header>
  );
};



