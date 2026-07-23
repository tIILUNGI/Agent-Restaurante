import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ChatAgent } from './components/ChatAgent';
import { RagManager } from './components/RagManager';
import { AngolaCulture } from './components/AngolaCulture';
import { MenuCatalog } from './components/MenuCatalog';
import { ReservationSystem } from './components/ReservationSystem';
import { WeatherData } from './types';
import { getWeatherForCity, getRAGDocuments } from './data/knowledgeBase';

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'rag' | 'angola' | 'menu' | 'reservations'>('chat');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [documentCount, setDocumentCount] = useState<number>(2);
  const [initialPromptForChat, setInitialPromptForChat] = useState<string | null>(null);

  useEffect(() => {
    // Load weather locally
    setWeather(getWeatherForCity('Luanda'));

    // Load RAG document count from localStorage
    const docs = getRAGDocuments();
    setDocumentCount(docs.length);
  }, []);

  const handleAskAgentFromCatalog = (promptText: string) => {
    setInitialPromptForChat(promptText);
    setActiveTab('chat');
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 font-sans antialiased selection:bg-[#E05A00] selection:text-white max-w-full overflow-x-hidden">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        weather={weather}
        documentCount={documentCount}
      />

      <main>
        {activeTab === 'chat' && (
          <ChatAgent
            weather={weather}
            onNavigateTab={setActiveTab}
            documentCount={documentCount}
          />
        )}

        {activeTab === 'rag' && (
          <RagManager onDocumentCountChange={setDocumentCount} />
        )}

        {activeTab === 'angola' && (
          <AngolaCulture
            weather={weather}
            onSelectCityWeather={(city) => setWeather(getWeatherForCity(city))}
            onAskAgent={handleAskAgentFromCatalog}
          />
        )}

        {activeTab === 'menu' && (
          <MenuCatalog onAskAgent={handleAskAgentFromCatalog} />
        )}

        {activeTab === 'reservations' && <ReservationSystem />}
      </main>
    </div>
  );
}

