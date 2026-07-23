import React, { useState } from 'react';
import { Globe, Utensils, CloudSun, Compass, ShieldCheck, Heart, Sparkles, DollarSign, ChevronRight } from 'lucide-react';
import { WeatherData, AngolaRegionInfo, IngredientGuide } from '../types';

interface AngolaCultureProps {
  weather: WeatherData | null;
  onSelectCityWeather: (city: string) => void;
  onAskAgent: (query: string) => void;
}

const REGIONS_DATA: AngolaRegionInfo[] = [
  {
    id: 'luanda',
    regionName: 'Ilha de Luanda & Baía',
    province: 'Luanda',
    specialtyDish: 'Mufete de Cacusso Grelhado com Feijão de Óleo de Palma',
    description: 'Especialidade praiana farta com peixe cacusso grelhado na brasa de carvão, acompanhado de feijão de dendém, banana pão assada, kizaka e molho misto de cebola com gindo.',
    typicalIngredients: ['Cacusso Fresco', 'Feijão de Óleo de Palma', 'Farofa de Kizaka', 'Banana Pão Assada', 'Gindo'],
    averagePriceKz: 16500,
    imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'huila',
    regionName: 'Serra da Chela & Planalto',
    province: 'Huíla (Lubango)',
    specialtyDish: 'Caldeirada de Cabrito da Huíla com Batata Doce',
    description: 'Prato reconfortante preparado com carne de cabrito tenra marinada em vinho tinto, alho, louro, pimentões e batatas doces cozinhadas suavemente.',
    typicalIngredients: ['Cabrito da Huíla', 'Vinho Tinto Reserva', 'Batata Doce Amarela', 'Pimentões', 'Louro'],
    averagePriceKz: 18500,
    imageUrl: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'huambo',
    regionName: 'Planalto Central Agrícola',
    province: 'Huambo',
    specialtyDish: 'Kit Sacola Hortifruti Orgânico & Fuba Fina de Mandioca',
    description: 'Os melhores vegetais e tubérculos cultivados no solo fértil do Huambo, essenciais para preparar o funje de mandioca tradicional.',
    typicalIngredients: ['Mandioca do Huambo', 'Batata Doce', 'Banana Pão', 'Fuba Fina', 'Tomate Orgânico'],
    averagePriceKz: 12500,
    imageUrl: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'benguela',
    regionName: 'Costa Marítima de Benguela',
    province: 'Benguela',
    specialtyDish: 'Choco Grelhado com Molho Misto e Ginguba Torrada',
    description: 'Marisco fresco da costa atlântica grelhado ao alho e azeite, salpicado com ginguba torrada crocante moída no momento.',
    typicalIngredients: ['Choco Fresco', 'Ginguba Torrada', 'Limão de Luanda', 'Alho', 'Azeite Extra Virgem'],
    averagePriceKz: 12000,
    imageUrl: 'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?w=600&auto=format&fit=crop&q=80'
  }
];

const INGREDIENTS_GUIDE: IngredientGuide[] = [
  {
    id: 'dendem',
    name: 'Óleo de Palma (Dendém)',
    nativeName: 'Óleo de Palma Puríssimo',
    description: 'Azeite vermelho extraído da palmeira de dendém. Confere a cor alaranjada vibrante, sabor característico e riqueza nutricional à Muamba e ao Feijão de Palma.',
    origin: 'Cuanza Sul e Zaire, Angola',
    dishesUsedIn: ['Muamba de Galinha', 'Feijão de Óleo de Palma', 'Caldeirada de Peixe'],
    healthBenefits: 'Rico em Vitamina A, Betacaroteno e antioxidantes naturais.'
  },
  {
    id: 'kizaka',
    name: 'Kizaka (Folhas de Mandioca)',
    nativeName: 'Kizaka / Quisaca',
    description: 'Folhas tenras da mandioca pisadas no pilão e cozinhadas com óleo de palma, amendoim (ginguba) ou peixe seco.',
    origin: 'Uíge e Malanje, Angola',
    dishesUsedIn: ['Mufete de Cacusso', 'Acompanhamento do Funje', 'Kizaka com Peixe Seco'],
    healthBenefits: 'Rica em fibras, proteínas vegetais e ferro.'
  },
  {
    id: 'mucua',
    name: 'Múcua (Fruto do Baobá)',
    nativeName: 'Múcua do Imbondeiro',
    description: 'Fruto sagrado do imbondeiro com polpa esbranquiçada cítrica e aveludada. Utilizado em sumos refrescantes, gelados e licores.',
    origin: 'Malanje e Bengo, Angola',
    dishesUsedIn: ['Suco Natural de Múcua', 'Gelato de Múcua', 'Molhos para Saladas'],
    healthBenefits: 'Possui 6x mais Vitamina C do que a laranja e elevado teor de potássio.'
  },
  {
    id: 'funje',
    name: 'Funje de Mandioca / Milho',
    nativeName: 'Funje Tradicional',
    description: 'Elemento fundamental da mesa angolana. Massa aveludada preparada batendo fuba fina de mandioca ou milho em água a ferver com colher de pau.',
    origin: 'Nacional (Angola)',
    dishesUsedIn: ['Muamba de Galinha', 'Caldeirada', 'Moqueca Angolana'],
    healthBenefits: 'Alimento 100% sem glúten, fornece energia duradoura.'
  }
];

export const AngolaCulture: React.FC<AngolaCultureProps> = ({
  weather,
  onSelectCityWeather,
  onAskAgent
}) => {
  const [selectedRegion, setSelectedRegion] = useState<AngolaRegionInfo>(REGIONS_DATA[0]);
  const [convertAmount, setConvertAmount] = useState<number>(15000);

  return (
    <div className="space-y-6 text-stone-900 font-sans">
      {/* Header Banner */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-amber-100 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-[#E05A00] text-white text-xs font-mono font-bold px-2.5 py-0.5 rounded-full uppercase">
                gastronomia 🇦🇴 angola
              </span>
              <span className="text-xs text-stone-600 font-mono flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#E05A00]" /> Preços em Kwanzas (AOA)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
              Culinária & Mercado - Pense Lógico Sabores
            </h1>
            <p className="text-sm text-stone-600 max-w-2xl">
              Explore os pratos emblemáticos de Luanda, Benguela, Huambo e Huíla. Todos os cardápios, cestas de supermercado e cotações são apresentados diretamente em <strong className="text-stone-900">Kwanzas (Kz AOA)</strong>.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 p-3 rounded-xl shrink-0">
            <Globe className="w-8 h-8 text-[#E05A00]" />
            <div>
              <p className="text-xs text-stone-600 font-mono uppercase font-semibold">Sede Principal</p>
              <p className="text-sm font-bold text-stone-900">Talatona / Marginal de Luanda</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bento Grid Layout - Main Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Interactive Regions (Spans 2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Bento Card: Regions Selector */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-mono font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#E05A00]" /> Regiões Gastronômicas de Angola
              </h2>
              <span className="text-xs text-stone-500 font-mono">Selecione uma província</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {REGIONS_DATA.map((reg) => (
                <button
                  key={reg.id}
                  onClick={() => setSelectedRegion(reg)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedRegion.id === reg.id
                      ? 'bg-[#E05A00] border-[#E05A00] text-white font-bold shadow-sm'
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:text-stone-900 hover:border-amber-300'
                  }`}
                >
                  <p className="text-xs font-mono uppercase opacity-80">{reg.province}</p>
                  <p className="text-sm font-semibold truncate">{reg.regionName}</p>
                </button>
              ))}
            </div>

            {/* Selected Region Spotlight Detail */}
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-col md:flex-row gap-5 items-center">
                <img
                  src={selectedRegion.imageUrl}
                  alt={selectedRegion.specialtyDish}
                  className="w-full md:w-48 h-36 object-cover rounded-xl border border-stone-200"
                />
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#E05A00] bg-amber-100 px-2 py-0.5 rounded border border-amber-300 uppercase font-bold">
                      Província de {selectedRegion.province}
                    </span>
                    <span className="text-base font-mono font-bold text-stone-900">
                      Kz {selectedRegion.averagePriceKz.toLocaleString('pt-AO')},00 AOA
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-stone-900">
                    {selectedRegion.specialtyDish}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {selectedRegion.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {selectedRegion.typicalIngredients.map((ing, i) => (
                      <span key={i} className="text-[10px] bg-white text-stone-700 border border-stone-200 px-2 py-0.5 rounded-md font-mono font-bold">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => onAskAgent(`Gostaria de pedir ou saber detalhes da receita do ${selectedRegion.specialtyDish} de ${selectedRegion.province} no Pense Lógico Sabores`)}
                  className="bg-[#E05A00] text-white font-extrabold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 hover:bg-[#c84e00] transition-colors shadow-sm"
                >
                  <Utensils className="w-3.5 h-3.5" /> Perguntar ao Agente IA <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Bento Card: Essential Angolan Ingredients Guide */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 shadow-sm">
            <h2 className="text-sm font-mono font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E05A00]" /> Guia de Ingredientes Tradicionais Angolanos
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {INGREDIENTS_GUIDE.map((ing) => (
                <div key={ing.id} className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-2 hover:border-amber-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-stone-900">{ing.name}</h3>
                    <span className="text-[10px] font-mono text-[#E05A00] bg-amber-100 px-2 py-0.5 rounded font-bold border border-amber-300">
                      {ing.origin}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    {ing.description}
                  </p>
                  <div className="text-[11px] text-stone-700 font-mono bg-white p-2 rounded-lg border border-stone-200">
                    <strong className="text-[#E05A00]">Saúde:</strong> {ing.healthBenefits}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Currency & Weather Bento Widgets (Spans 1 Col) */}
        <div className="space-y-6">
          
          {/* Bento Card: Weather Switcher in Angolan Cities */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-mono font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
                <CloudSun className="w-4 h-4 text-[#E05A00]" /> Clima & Sugestões de Pratos
              </h2>
            </div>

            {weather && (
              <div className="bg-stone-50 border border-stone-200 p-4 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-stone-500 font-mono">Província Selecionada</span>
                    <h3 className="text-lg font-bold text-stone-900">{weather.city}</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-mono font-extrabold text-[#E05A00]">{weather.temperature}°C</span>
                    <p className="text-[11px] text-stone-500">{weather.condition}</p>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-lg border border-stone-200">
                  <p className="text-xs text-stone-700 leading-relaxed">
                    <strong className="text-[#E05A00]">Dica do Sommelier/Chef:</strong> {weather.recommendation}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-[11px] font-mono text-stone-500 font-semibold">Trocar Província:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Luanda', 'Benguela', 'Huambo', 'Lubango', 'Cabinda'].map((c) => (
                      <button
                        key={c}
                        onClick={() => onSelectCityWeather(c)}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-mono transition-colors ${
                          weather.city.toLowerCase() === c.toLowerCase()
                            ? 'bg-[#E05A00] text-white font-bold border-[#E05A00]'
                            : 'bg-white text-stone-600 border-stone-200 hover:text-stone-900'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bento Card: Kwanza (AOA) Pricing Benchmarks */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 shadow-sm">
            <h2 className="text-sm font-mono font-bold text-stone-900 uppercase tracking-wider flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#E05A00]" /> Guia de Cotação de Kwanzas (AOA)
            </h2>

            <div className="bg-stone-50 border border-stone-200 p-4 rounded-xl space-y-3">
              <div className="space-y-1">
                <label className="text-xs text-stone-600 font-mono font-semibold">Simulador de Valor (Kz AOA):</label>
                <input
                  type="number"
                  value={convertAmount}
                  onChange={(e) => setConvertAmount(Number(e.target.value))}
                  className="w-full bg-white border border-stone-200 text-stone-900 font-mono font-bold px-3 py-2 rounded-xl text-sm focus:outline-none focus:border-[#E05A00]"
                />
              </div>

              <div className="space-y-2 text-xs font-mono pt-2 border-t border-stone-200">
                <div className="flex justify-between text-stone-700">
                  <span>Muamba de Galinha:</span>
                  <span className="text-[#E05A00] font-bold">Kz 14.500,00 AOA</span>
                </div>
                <div className="flex justify-between text-stone-700">
                  <span>Mufete da Ilha de Luanda:</span>
                  <span className="text-[#E05A00] font-bold">Kz 16.500,00 AOA</span>
                </div>
                <div className="flex justify-between text-stone-700">
                  <span>Kit Hortifruti do Huambo:</span>
                  <span className="text-[#E05A00] font-bold">Kz 12.500,00 AOA</span>
                </div>
                <div className="flex justify-between text-stone-700">
                  <span>Cerveja Cuca Gelada:</span>
                  <span className="text-[#E05A00] font-bold">Kz 2.500,00 AOA</span>
                </div>
              </div>

              <button
                onClick={() => onAskAgent(`Quais pratos posso pedir com um orçamento de Kz ${convertAmount} AOA no Pense Lógico Sabores?`)}
                className="w-full bg-amber-100 hover:bg-[#E05A00] text-[#E05A00] hover:text-white font-extrabold text-xs py-2 rounded-xl border border-amber-300 transition-all shadow-sm"
              >
                Consultar Refeição para Kz {convertAmount.toLocaleString('pt-AO')} AOA
              </button>
            </div>
          </div>

          {/* Bento Card: Guarantee & Cultural Honor */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-[#E05A00]">
              <ShieldCheck className="w-5 h-5" />
              <h3 className="text-sm font-bold text-stone-900">Compromisso Pense Lógico Sabores</h3>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Ingredientes 100% autênticos provenientes dos agricultores e pescadores de Angola. Entregas express em Talatona, Maianga, Alvalade e Miramar.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
