import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Volume2, Sparkles, BookOpen, Clock, UtensilsCrossed, CloudSun, Mic, RefreshCw, Globe, VolumeX, MicOff } from 'lucide-react';
import { ChatMessage, WeatherData } from '../types';

interface ChatAgentProps {
  weather: WeatherData | null;
  onNavigateTab: (tab: 'chat' | 'rag' | 'angola' | 'menu' | 'reservations') => void;
  documentCount: number;
}

export const ChatAgent: React.FC<ChatAgentProps> = ({
  weather,
  onNavigateTab,
  documentCount
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'agent',
      text: 'Olá! Seja muito bem-vindo ao Restaurante e Supermercado Gourmet Pense Lógico Sabores em Luanda, Angola. Sou seu assistente de Inteligência Artificial.\n\nComo posso ajudá-lo hoje, kamba? Você pode consultar nosso cardápio em Kwanzas (AOA), solicitar a receita de Muamba ou Mufete, checar os produtos do supermercado gourmet ou reservar uma mesa para Talatona ou Marginal de Luanda!',
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      citations: [
        {
          docName: 'Cardapio_e_Diretrizes_Pense_Logico_Sabores.txt',
          pageNumber: 1,
          snippet: 'Boas-vindas oficiais, pratos típicos de Angola em Kwanzas (AOA) e localização do Pense Lógico Sabores em Luanda.'
        }
      ]
    }
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeAudioMessageId, setActiveAudioMessageId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingText, setRecordingText] = useState<string>('');
  const [selectedCity] = useState('Luanda');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, recordingText]);

  // Clean text for TTS
  const cleanTextForSpeech = (rawText: string) => {
    return rawText
      .replace(/[*_#`~]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\[.*?\]\(.*?\)/g, '')
      .trim();
  };

  // Play Speech Synthesis TTS out loud
  const handlePlayTTS = (message: ChatMessage) => {
    if (!('speechSynthesis' in window)) {
      alert('Seu navegador não suporta a síntese de voz (Web Speech API).');
      return;
    }

    if (activeAudioMessageId === message.id) {
      window.speechSynthesis.cancel();
      setActiveAudioMessageId(null);
      return;
    }

    // Stop previous audio
    window.speechSynthesis.cancel();
    setActiveAudioMessageId(message.id);

    const textToSpeak = cleanTextForSpeech(message.text);
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'pt-PT'; // Portuguese audio
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setActiveAudioMessageId(null);
    };

    utterance.onerror = () => {
      setActiveAudioMessageId(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  // Send message to Gemini / RAG backend
  const handleSendMessage = async (textToSend?: string, isFromVoice: boolean = false) => {
    const promptText = textToSend || input.trim();
    if (!promptText || isLoading) return;

    const userMessageId = `user-${Date.now()}`;
    const userMessage: ChatMessage = {
      id: userMessageId,
      sender: 'user',
      text: promptText,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setRecordingText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText, city: selectedCity })
      });

      if (!response.ok) {
        throw new Error('Falha ao se comunicar com o agente de IA.');
      }

      const data = await response.json();

      const agentMessage: ChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        text: data.text,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        citations: data.citations,
        recipeCard: data.recipeCard,
        menuItemCard: data.menuItemCard,
        weatherContext: data.weatherContext,
        pipelineTrace: data.pipelineTrace
      };

      setMessages(prev => [...prev, agentMessage]);

      // If user sent query by voice, automatically speak the agent response out loud!
      if (isFromVoice) {
        setTimeout(() => {
          handlePlayTTS(agentMessage);
        }, 300);
      }
    } catch (error: any) {
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'agent',
        text: 'Desculpe, kamba. Ocorreu uma instabilidade ao consultar os dados RAG do Pense Lógico Sabores ou executar o agente. Por favor, tente novamente.',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Real Speech Recognition handler
  const handleToggleVoiceRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Fallback for browsers without SpeechRecognition
      setIsRecording(true);
      setRecordingText('Ouvindo... (Modo Simulado de Voz)');
      setTimeout(() => {
        setIsRecording(false);
        setRecordingText('');
        const sampleQuery = 'Quais são as sugestões de pratos do Pense Lógico Sabores para o clima de Luanda?';
        setInput(sampleQuery);
        handleSendMessage(sampleQuery, true);
      }, 3000);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = 'pt-PT'; // Portuguese
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsRecording(true);
        setRecordingText('Ouvindo sua voz em português... Fale agora!');
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setRecordingText(transcript);
        if (event.results[0].isFinal) {
          setIsRecording(false);
          if (transcript.trim()) {
            handleSendMessage(transcript.trim(), true);
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Erro no reconhecimento de voz:', event.error);
        setIsRecording(false);
        setRecordingText('');
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.start();
    } catch (err) {
      console.error('Falha ao iniciar áudio:', err);
      setIsRecording(false);
    }
  };

  const QUICK_PROMPTS = [
    { label: '🍲 Muamba de Galinha com Funje', prompt: 'Qual é a receita e preço em Kwanzas da Muamba de Galinha do Pense Lógico Sabores?' },
    { label: '🐟 Mufete da Ilha de Luanda', prompt: 'Quais são os acompanhamentos do Mufete de Cacusso no Pense Lógico Sabores em Talatona?' },
    { label: '🛒 Kit Hortifruti do Huambo', prompt: 'Quais vegetais do Planalto Central estão disponíveis no supermercado gourmet?' },
    { label: '🍺 Bebidas & Cuca Gelada', prompt: 'Quais cervejas angolanas, vinhos e suco de múcua estão disponíveis?' },
    { label: '🌤️ Sugestão Clima Luanda', prompt: 'O que você recomenda de prato e bebida para o clima atual de Luanda?' },
    { label: '📅 Reservar Mesa em Luanda', prompt: 'Como faço para reservar uma mesa para 4 pessoas no Pense Lógico Sabores em Talatona?' }
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-7xl mx-auto p-3 sm:p-6 gap-4 font-sans">
      
      {/* Top Status & Weather Banner - High Contrast Light Theme */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-stone-800">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-amber-100 border border-amber-200 text-[#E05A00] rounded-xl font-bold">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-extrabold text-stone-900 text-sm sm:text-base flex items-center gap-2">
              Pense Lógico Sabores 🇦🇴 (Gemini 3.6 Flash)
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-1.5"></span>
                RAG Angola Ativo
              </span>
            </h2>
            <p className="text-xs text-stone-500 font-medium">
              {documentCount} documento(s) indexado(s) em Kwanzas (AOA) • Voz & Síntese TTS Ativa
            </p>
          </div>
        </div>

        {weather && (
          <div className="flex items-center gap-3 bg-amber-50/80 px-3.5 py-2 rounded-xl border border-amber-200/80 w-full md:w-auto text-xs">
            <CloudSun className="w-5 h-5 text-[#E05A00] shrink-0" />
            <div className="flex-1">
              <div className="flex items-center gap-2 font-semibold text-stone-900">
                <span>{weather.city}: <strong className="text-[#E05A00] font-mono">{weather.temperature}°C</strong></span>
                <span className="text-stone-500 font-normal">({weather.condition})</span>
              </div>
              <p className="text-[11px] text-stone-600 line-clamp-1">{weather.recommendation}</p>
            </div>
          </div>
        )}
      </div>

      {/* Main Chat Conversation Container */}
      <div className="flex-1 bg-white border border-stone-200 rounded-2xl p-4 overflow-y-auto flex flex-col space-y-4 shadow-sm">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start space-x-3 max-w-3xl ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse space-x-reverse' : 'mr-auto'
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm font-bold ${
                msg.sender === 'user'
                  ? 'bg-[#E05A00] text-white font-extrabold'
                  : 'bg-amber-100 border border-amber-300 text-[#E05A00]'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            {/* Content Bubble */}
            <div className="flex flex-col space-y-2 max-w-2xl">
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#E05A00] text-white font-medium rounded-tr-none shadow-sm'
                    : 'bg-stone-50 border border-stone-200 text-stone-900 rounded-tl-none shadow-sm'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Response Length Counter Badge */}
                {msg.sender === 'agent' && (
                  <div className="mt-3 pt-2 border-t border-stone-200 flex items-center justify-between text-[11px] text-stone-500 font-mono">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-stone-400" /> {msg.timestamp}
                    </span>
                    <span className="bg-stone-100 px-2 py-0.5 rounded-full border border-stone-200 text-[10px]">
                      {msg.text.length} / 2000 chars
                    </span>
                  </div>
                )}
              </div>

              {/* RAG Citations Block */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="bg-amber-50/90 border border-amber-200 rounded-xl p-3 text-xs text-stone-800 space-y-1.5 shadow-sm">
                  <div className="flex items-center gap-1.5 font-mono font-bold text-[#E05A00]">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Fontes do RAG Pense Lógico Sabores Citadas:</span>
                  </div>
                  <div className="space-y-1.5">
                    {msg.citations.map((cit, idx) => (
                      <div key={idx} className="bg-white p-2.5 rounded-lg border border-amber-200/80">
                        <span className="font-semibold text-stone-900 block font-mono">
                          📄 {cit.docName} {cit.pageNumber ? `(Pág. ${cit.pageNumber})` : ''}
                        </span>
                        <p className="text-[11px] text-stone-600 italic line-clamp-2 mt-0.5">
                          "{cit.snippet}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recipe Card (if present) */}
              {msg.recipeCard && (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 text-xs text-stone-800 shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-[#E05A00] flex items-center gap-1.5">
                      <UtensilsCrossed className="w-4 h-4" />
                      {msg.recipeCard.title}
                    </span>
                    <span className="bg-amber-200/80 text-stone-900 border border-amber-300 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold">
                      {msg.recipeCard.prepTime}
                    </span>
                  </div>
                  <p className="text-stone-700">{msg.recipeCard.description}</p>
                  
                  <div className="bg-white p-3 rounded-xl border border-amber-200">
                    <strong className="text-[#E05A00] font-mono block mb-1">Ingredientes Tradicionais:</strong>
                    <ul className="list-disc list-inside space-y-0.5 text-stone-700">
                      {msg.recipeCard.ingredients.slice(0, 5).map((ing, idx) => (
                        <li key={idx}>{ing}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="text-[11px] text-stone-600 font-mono">
                    <span>👨‍🍳 Dica do Chef: {msg.recipeCard.chefTips}</span>
                  </div>
                </div>
              )}

              {/* Menu Item Card (if present) */}
              {msg.menuItemCard && (
                <div className="bg-stone-50 border border-stone-200 rounded-2xl p-3 flex gap-3 text-xs text-stone-800 shadow-sm">
                  {msg.menuItemCard.imageUrl && (
                    <img
                      src={msg.menuItemCard.imageUrl}
                      alt={msg.menuItemCard.name}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 border border-stone-200"
                    />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-[#E05A00] text-sm">{msg.menuItemCard.name}</h4>
                      <span className="font-extrabold text-stone-900 text-sm font-mono">
                        Kz {msg.menuItemCard.price.toLocaleString('pt-AO')},00 AOA
                      </span>
                    </div>
                    <p className="text-stone-600 my-1">{msg.menuItemCard.description}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {msg.menuItemCard.dietary.map((d, idx) => (
                        <span key={idx} className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full border border-emerald-300 font-mono font-bold">
                          {d.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Action Toolbar for Agent Output (TTS, Pipeline trace) */}
              {msg.sender === 'agent' && (
                <div className="flex items-center space-x-3 text-xs text-stone-600 px-1 font-mono">
                  <button
                    onClick={() => handlePlayTTS(msg)}
                    className="flex items-center space-x-1.5 text-stone-700 hover:text-[#E05A00] transition-colors font-semibold bg-stone-100 hover:bg-amber-100 border border-stone-200 px-2.5 py-1 rounded-lg"
                  >
                    {activeAudioMessageId === msg.id ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5 text-[#E05A00] animate-bounce" />
                        <span className="text-[#E05A00] font-bold">Parar voz</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-[#E05A00]" />
                        <span>Ouvir agente (Falar)</span>
                      </>
                    )}
                  </button>

                  {msg.pipelineTrace && (
                    <span className="flex items-center space-x-1 text-stone-400 text-[11px]">
                      <Globe className="w-3.5 h-3.5" />
                      <span>Pipeline: {msg.pipelineTrace.executionTimeMs}ms</span>
                    </span>
                  )}
                </div>
              )}

            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-3 text-[#E05A00] text-xs py-2.5 bg-amber-50 rounded-xl px-4 border border-amber-200 animate-pulse font-mono font-bold shadow-sm">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Consultando RAG Pense Lógico Sabores, Clima de Luanda & Gemini...</span>
          </div>
        )}

        {isRecording && (
          <div className="flex items-center space-x-3 text-red-700 text-xs py-2.5 bg-red-50 rounded-xl px-4 border border-red-200 font-mono font-bold shadow-sm animate-pulse">
            <Mic className="w-4 h-4 text-red-600 animate-bounce" />
            <span>{recordingText || 'Gravando áudio... Fale a sua pergunta para o restaurante!'}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Chips */}
      <div className="flex overflow-x-auto gap-2 py-1 scrollbar-none">
        {QUICK_PROMPTS.map((item, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(item.prompt)}
            disabled={isLoading}
            className="whitespace-nowrap bg-white hover:bg-amber-50 text-stone-700 hover:text-[#E05A00] border border-stone-200 hover:border-amber-300 text-xs px-3.5 py-1.5 rounded-full transition-all shrink-0 font-semibold shadow-sm"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Input Form Bar */}
      <div className="bg-white border border-stone-200 rounded-2xl p-2 sm:p-3 flex items-center space-x-2 shadow-sm">
        
        <button
          onClick={handleToggleVoiceRecording}
          disabled={isLoading}
          title={isRecording ? 'Parar gravação de áudio' : 'Gravar áudio / Falar com o agente'}
          className={`p-2.5 rounded-xl border transition-all ${
            isRecording
              ? 'bg-red-500 text-white border-red-600 animate-pulse shadow-md'
              : 'bg-stone-100 border-stone-200 text-stone-700 hover:text-[#E05A00] hover:bg-amber-50 hover:border-amber-300'
          }`}
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
          placeholder="Pergunte sobre Muamba, Mufete, preços em Kwanzas do Pense Lógico Sabores..."
          className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-[#E05A00] focus:bg-white transition-all font-medium"
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={!input.trim() || isLoading}
          className="bg-[#E05A00] hover:bg-[#c84e00] text-white font-extrabold p-2.5 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

    </div>
  );
};


