import React, { useState, useEffect } from 'react';
import { Upload, FileText, Trash2, Search, Sparkles, CheckCircle2, AlertCircle, RefreshCw, FileCheck, Database } from 'lucide-react';
import { RAGDocument, DocumentChunk } from '../types';

interface RagManagerProps {
  onDocumentCountChange: (count: number) => void;
}

export const RagManager: React.FC<RagManagerProps> = ({ onDocumentCountChange }) => {
  const [documents, setDocuments] = useState<RAGDocument[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResultChunks, setSearchResultChunks] = useState<DocumentChunk[]>([]);
  const [selectedDocForPreview, setSelectedDocForPreview] = useState<RAGDocument | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchDocuments = async () => {
    try {
      const res = await fetch('/api/rag/documents');
      const data = await res.json();
      if (data.documents) {
        setDocuments(data.documents);
        onDocumentCountChange(data.documents.length);
      }
    } catch (e) {
      console.error('Error fetching RAG documents:', e);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    setNotification(null);

    try {
      const res = await fetch('/api/rag/upload', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        setNotification({ type: 'success', message: `Documento "${file.name}" indexado no RAG com sucesso!` });
        await fetchDocuments();
      } else {
        setNotification({ type: 'error', message: data.error || 'Erro ao enviar arquivo.' });
      }
    } catch (e: any) {
      setNotification({ type: 'error', message: 'Erro de rede ao enviar arquivo para o servidor RAG.' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    try {
      const res = await fetch(`/api/rag/documents/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setNotification({ type: 'success', message: 'Documento removido da base RAG.' });
        await fetchDocuments();
        if (selectedDocForPreview?.id === id) setSelectedDocForPreview(null);
      }
    } catch (e) {
      console.error('Error deleting document:', e);
    }
  };

  const handleSemanticSearch = () => {
    if (!searchQuery.trim()) return;

    const queryTerms = searchQuery.toLowerCase().split(/\s+/);
    const matchedChunks: DocumentChunk[] = [];

    documents.forEach(doc => {
      if (doc.chunks) {
        doc.chunks.forEach(chunk => {
          const text = chunk.text.toLowerCase();
          if (queryTerms.some(term => text.includes(term))) {
            matchedChunks.push(chunk);
          }
        });
      }
    });

    setSearchResultChunks(matchedChunks);
  };

  const totalChunks = documents.reduce((sum, doc) => sum + (doc.chunksCount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 text-stone-900 font-sans">
      
      {/* Header & Stats Banner */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-[#E05A00] text-xs font-mono font-bold mb-1 uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>RAG Vector Storage & Document Intelligence</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900">Base de Conhecimento RAG - Pense Lógico Sabores 🇦🇴</h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl font-sans">
            Envie manuais de restaurante, tabelas em Kwanzas (AOA), cardápios de Luanda e receitas de Angola para alimentar a base de conhecimento com busca semântica de alta precisão.
          </p>
        </div>

        {/* Index Metrics */}
        <div className="flex items-center gap-3 w-full md:w-auto font-mono">
          <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-center flex-1 md:w-32">
            <span className="block text-xl font-extrabold text-[#E05A00]">{documents.length}</span>
            <span className="text-[10px] text-stone-600 font-bold uppercase tracking-wider">Documentos</span>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl text-center flex-1 md:w-32">
            <span className="block text-xl font-extrabold text-emerald-800">{totalChunks}</span>
            <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">Vetores/Chunks</span>
          </div>
        </div>
      </div>

      {/* Notification toast */}
      {notification && (
        <div
          className={`p-4 rounded-xl text-xs font-mono border flex items-center gap-2 font-semibold ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {notification.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" /> : <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Grid: Upload & Search Left, Document List Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* File Upload Box */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-extrabold text-stone-900 text-sm uppercase tracking-wider font-mono flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#E05A00]" />
              Upload de Documento RAG
            </h3>

            <div className="border-2 border-dashed border-stone-300 hover:border-[#E05A00] rounded-2xl p-6 text-center transition-all bg-amber-50/40">
              <input
                type="file"
                id="rag-file-input"
                onChange={handleFileUpload}
                accept=".pdf,.docx,.doc,.xlsx,.xls,.txt,.csv,.json"
                className="hidden"
                disabled={isUploading}
              />
              <label
                htmlFor="rag-file-input"
                className="cursor-pointer flex flex-col items-center justify-center space-y-2"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-100 border border-amber-300 text-[#E05A00] flex items-center justify-center font-bold shadow-sm">
                  {isUploading ? <RefreshCw className="w-6 h-6 animate-spin" /> : <FileText className="w-6 h-6" />}
                </div>
                <span className="text-sm font-bold text-stone-900">
                  {isUploading ? 'Processando e Indexando...' : 'Clique para selecionar arquivo'}
                </span>
                <span className="text-xs text-stone-500 font-mono">
                  Suporta PDF, Word, Excel, CSV, TXT e JSON
                </span>
              </label>
            </div>

            <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 text-xs text-stone-700 space-y-1">
              <strong className="text-[#E05A00] font-mono block mb-1">💡 Dica Pense Lógico Sabores Angola:</strong>
              <p className="leading-relaxed">Envie manuais de receitas, tabelas de preços em Kwanzas, inventários do supermercado gourmet ou diretrizes do restaurante Pense Lógico Sabores em Talatona.</p>
            </div>
          </div>

          {/* RAG Semantic Search Test Sandbox */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-extrabold text-stone-900 text-xs uppercase tracking-wider font-mono flex items-center gap-2">
              <Search className="w-4 h-4 text-[#E05A00]" />
              Testar Busca Semântica RAG
            </h3>

            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Ex: Muamba, Kwanzas, Talatona, Funje..."
                className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-[#E05A00] font-mono"
              />
              <button
                onClick={handleSemanticSearch}
                className="bg-[#E05A00] hover:bg-[#c84e00] text-white font-extrabold px-3 py-2 rounded-xl text-xs transition-all shadow-sm"
              >
                Buscar
              </button>
            </div>

            {searchResultChunks.length > 0 && (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1 font-mono">
                <span className="text-xs font-bold text-[#E05A00]">
                  {searchResultChunks.length} trecho(s) correspondente(s):
                </span>
                {searchResultChunks.map((chunk, idx) => (
                  <div key={idx} className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 text-xs space-y-1">
                    <span className="font-bold text-stone-900 block">
                      📄 {chunk.docName} (Pág. {chunk.pageNumber || 1})
                    </span>
                    <p className="text-stone-600 italic text-[11px]">"{chunk.text}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Documents List & Chunk Viewer */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-extrabold text-stone-900 text-sm uppercase tracking-wider font-mono flex items-center gap-2">
              <Database className="w-4 h-4 text-[#E05A00]" />
              Documentos Indexados na Base RAG
            </h3>

            {documents.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-stone-300 rounded-2xl text-stone-500 text-sm font-mono">
                Nenhum documento cadastrado ainda.
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map(doc => (
                  <div
                    key={doc.id}
                    className="bg-stone-50 border border-stone-200 hover:border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all shadow-sm"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2.5 bg-amber-100 border border-amber-300 text-[#E05A00] rounded-xl font-bold">
                        <FileCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-extrabold text-stone-900 text-sm">{doc.name}</h4>
                          {doc.isPreloaded && (
                            <span className="text-[10px] font-mono bg-amber-100 text-[#E05A00] border border-amber-300 px-2 py-0.2 rounded-full font-bold">
                              Pré-carregado 🇦🇴
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-3 text-xs text-stone-500 font-mono mt-0.5">
                          <span>Tipo: {doc.type.toUpperCase()}</span>
                          <span>•</span>
                          <span>{doc.chunksCount} Chunks</span>
                          <span>•</span>
                          <span>{doc.uploadDate}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedDocForPreview(doc)}
                        className="bg-white hover:bg-stone-100 text-stone-800 border border-stone-200 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all shadow-sm"
                      >
                        Ver Conteúdo
                      </button>
                      <button
                        onClick={() => handleDeleteDocument(doc.id)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 p-2 rounded-xl transition-all border border-red-200"
                        title="Remover documento"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Document Content Modal / Inspector */}
          {selectedDocForPreview && (
            <div className="bg-white border border-amber-300 rounded-2xl p-5 shadow-md space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <h4 className="font-extrabold text-[#E05A00] text-sm font-mono flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Inspeção do Documento: {selectedDocForPreview.name}
                </h4>
                <button
                  onClick={() => setSelectedDocForPreview(null)}
                  className="text-stone-600 hover:text-stone-900 text-xs font-mono font-bold px-2.5 py-1 bg-stone-100 rounded-lg border border-stone-200"
                >
                  Fechar
                </button>
              </div>

              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 max-h-80 overflow-y-auto text-xs font-mono text-stone-800 leading-relaxed whitespace-pre-wrap">
                {selectedDocForPreview.content}
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};

