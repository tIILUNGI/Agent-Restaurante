import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ChatAgent } from './components/ChatAgent';
import { RagManager } from './components/RagManager';
import { AngolaCulture } from './components/AngolaCulture';
import { MenuCatalog } from './components/MenuCatalog';
import { ReservationSystem } from './components/ReservationSystem';
import { WeatherData } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'rag' | 'angola' | 'menu' | 'reservations'>('chat');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [documentCount, setDocumentCount] = useState<number>(2); // 2 default preloaded docs
  const [initialPromptForChat, setInitialPromptForChat] = useState<string | null>(null);

  useEffect(() => {
    // Fetch live weather for Luanda on initial mount
    fetch('/api/weather', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ city: 'Luanda' })
    })
      .then(res => res.json())
      .then(data => setWeather(data))
      .catch(err => console.error('Error loading initial weather:', err));

    // Fetch RAG documents count
    fetch('/api/rag/documents')
      .then(res => res.json())
      .then(data => {
        if (data.documents) {
          setDocumentCount(data.documents.length);
        }
      })
      .catch(err => console.error('Error loading RAG docs count:', err));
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

        {activeTab === 'angola' && <AngolaCulture />}

        {activeTab === 'menu' && (
          <MenuCatalog onAskAgent={handleAskAgentFromCatalog} />
        )}

        {activeTab === 'reservations' && <ReservationSystem />}
      </main>
    </div>
  );
}

