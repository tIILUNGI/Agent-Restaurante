import React, { useState, useEffect } from 'react';
import { Utensils, Tag, Sparkles, AlertCircle, MessageSquare, Clock, Filter } from 'lucide-react';
import { MenuItem } from '../types';

interface MenuCatalogProps {
  onAskAgent: (prompt: string) => void;
}

export const MenuCatalog: React.FC<MenuCatalogProps> = ({ onAskAgent }) => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('todos');
  const [activeDietary, setActiveDietary] = useState<string>('todos');

  useEffect(() => {
    fetch('/api/db/menu')
      .then(res => res.json())
      .then(data => setItems(data))
      .catch(err => console.error('Error fetching menu items:', err));
  }, []);

  const categories = [
    { id: 'todos', label: 'Todos os Itens 🇦🇴' },
    { id: 'pratos_principais', label: 'Pratos Típicos & Principais' },
    { id: 'entradas', label: 'Petiscos & Entradas' },
    { id: 'sobremesas', label: 'Sobremesas da Terra' },
    { id: 'bebidas', label: 'Bebidas & Vinhos' },
    { id: 'supermercado_gourmet', label: 'Supermercado Gourmet' }
  ];

  const dietaryFilters = [
    { id: 'todos', label: 'Todas Restrições' },
    { id: 'gluten_free', label: 'Sem Glúten' },
    { id: 'lactose_free', label: 'Sem Lactose' },
    { id: 'vegan', label: 'Vegano' },
    { id: 'vegetarian', label: 'Vegetariano' },
    { id: 'low_carb', label: 'Low Carb' }
  ];

  const filteredItems = items.filter(item => {
    const matchesCategory = activeCategory === 'todos' || item.category === activeCategory;
    const matchesDietary =
      activeDietary === 'todos' || item.dietary.includes(activeDietary as any);
    return matchesCategory && matchesDietary;
  });

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 text-stone-900 font-sans">
      
      {/* Header Banner */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-[#E05A00] text-xs font-mono font-bold mb-1 uppercase tracking-wider">
            <Utensils className="w-4 h-4" />
            <span>Gastronomia & Mercado Pense Lógico Sabores</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900">Cardápio & Supermercado Gourmet em Kwanzas (AOA)</h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl font-sans">
            Explore pratos tradicionais de Angola (Muamba de Galinha, Mufete de Cacusso, Caldeirada de Cabrito) e produtos frescos em Kwanzas.
          </p>
        </div>
      </div>

      {/* Category Tabs & Dietary Filter Bar */}
      <div className="space-y-3">
        {/* Category Tabs */}
        <div className="flex overflow-x-auto space-x-2 pb-2 scrollbar-none font-mono">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-[#E05A00] text-white shadow-sm'
                  : 'bg-white text-stone-600 border border-stone-200 hover:border-amber-300 hover:bg-amber-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Dietary Filters */}
        <div className="flex items-center space-x-2 overflow-x-auto text-xs pb-1 scrollbar-none font-mono">
          <span className="text-stone-500 flex items-center gap-1 font-semibold shrink-0">
            <Filter className="w-3.5 h-3.5 text-[#E05A00]" /> Filtrar:
          </span>
          {dietaryFilters.map(filter => (
            <button
              key={filter.id}
              onClick={() => setActiveDietary(filter.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-all ${
                activeDietary === filter.id
                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold'
                  : 'bg-white text-stone-600 border-stone-200 hover:text-stone-900'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Cards Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map(item => (
          <div
            key={item.id}
            className="bg-white border border-stone-200 hover:border-amber-400 rounded-2xl overflow-hidden flex flex-col justify-between transition-all group shadow-sm hover:shadow-md"
          >
            <div>
              {/* Image & Badges */}
              {item.imageUrl && (
                <div className="relative h-48 overflow-hidden bg-stone-100">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 flex flex-col gap-1 items-end font-mono">
                    {item.isDailySpecial && (
                      <span className="bg-[#E05A00] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Especial Angola
                      </span>
                    )}
                    {item.isPromotion && (
                      <span className="bg-rose-600 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
                        <Tag className="w-3 h-3" /> Promoção
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Card Body */}
              <div className="p-5 space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-extrabold text-stone-900 text-base group-hover:text-[#E05A00] transition-colors">
                    {item.name}
                  </h3>
                  <span className="font-mono font-extrabold text-[#E05A00] text-sm shrink-0">
                    Kz {item.price.toLocaleString('pt-AO')},00 AOA
                  </span>
                </div>

                <p className="text-xs text-stone-600 leading-relaxed line-clamp-3 font-sans">
                  {item.description}
                </p>

                {/* Promotion Details */}
                {item.promotionDetails && (
                  <div className="bg-rose-50 border border-rose-200 p-2 rounded-xl text-[11px] text-rose-700 font-mono font-semibold">
                    {item.promotionDetails}
                  </div>
                )}

                {/* Dietary Tags */}
                <div className="flex flex-wrap gap-1 font-mono">
                  {item.dietary.map((d, idx) => (
                    <span
                      key={idx}
                      className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] px-2 py-0.5 rounded-full font-bold"
                    >
                      {d.replace('_', ' ')}
                    </span>
                  ))}
                  {item.allergens.map((a, idx) => (
                    <span
                      key={idx}
                      className="bg-amber-50 text-[#E05A00] border border-amber-200 text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1"
                    >
                      <AlertCircle className="w-2.5 h-2.5" /> {a}
                    </span>
                  ))}
                </div>

                {/* Pairing Note */}
                {item.pairing && (
                  <div className="text-[11px] text-stone-600 border-t border-stone-100 pt-2 font-mono">
                    <strong className="text-[#E05A00]">🍷 Harmonização:</strong> {item.pairing}
                  </div>
                )}
              </div>
            </div>

            {/* Action Footer */}
            <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between font-mono">
              {item.prepTimeMinutes && (
                <span className="text-[11px] text-stone-500 flex items-center gap-1 font-semibold">
                  <Clock className="w-3.5 h-3.5 text-[#E05A00]" /> {item.prepTimeMinutes} min
                </span>
              )}

              <button
                onClick={() =>
                  onAskAgent(
                    `Quais são os detalhes dos ingredientes angolanos, acompanhamentos e modo de preparo de "${item.name}" no Pense Lógico Sabores?`
                  )
                }
                className="bg-amber-100 hover:bg-amber-200 text-[#E05A00] border border-amber-300 font-extrabold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition-all ml-auto shadow-sm"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Consultar atendente</span>
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

