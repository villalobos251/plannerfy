import React, { useState } from 'react';
import { Send, Image as ImageIcon, Loader2 } from 'lucide-react';

export default function ImageEditor() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Falha ao gerar imagem. Verifique se a chave de API é válida.');
      }

      setImageUrl(`data:image/jpeg;base64,${data.imageBase64}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto h-full flex flex-col">
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-slate-100">Gerador de Imagens AI</h2>
        <p className="text-slate-400 mt-1">Crie imagens personalizadas usando o Gemini 3.1 Flash Image Preview.</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center bg-[#20263a] border border-slate-700/50 rounded-2xl p-6 shadow-sm overflow-hidden relative">
        {loading ? (
          <div className="flex flex-col items-center justify-center text-teal-400 animate-pulse">
            <Loader2 size={48} className="animate-spin mb-4" />
            <p className="text-lg font-medium text-slate-400">Gerando sua imagem...</p>
          </div>
        ) : imageUrl ? (
          <img 
            src={imageUrl} 
            alt="Imagem gerada" 
            className="max-h-[500px] object-contain rounded-lg shadow-md"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-600">
            <ImageIcon size={64} className="mb-4" />
            <p className="text-lg font-medium text-slate-500">Nenhuma imagem gerada ainda</p>
          </div>
        )}

        {error && (
          <div className="absolute top-4 left-4 right-4 bg-red-500/10 text-red-400 p-4 rounded-xl border border-red-500/20 text-sm shadow-sm text-center">
            {error}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 flex gap-4 bg-[#20263a] p-2 rounded-xl shadow-sm border border-slate-700/50">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Descreva a imagem que deseja criar com detalhes..."
          className="flex-1 bg-transparent border-none focus:ring-0 px-4 outline-none text-slate-200 placeholder:text-slate-500"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="bg-teal-500 hover:bg-teal-400 text-[#0f172a] px-6 py-3 rounded-lg font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-teal-500/20"
        >
          {loading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
        </button>
      </form>
    </div>
  );
}
