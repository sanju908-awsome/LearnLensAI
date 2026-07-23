import React, { useState } from 'react';
import { 
  Layers, 
  Sparkles, 
  RotateCw, 
  Check, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Shuffle, 
  Loader2, 
  CheckCircle2, 
  Award,
  BrainCircuit
} from 'lucide-react';
import { FlashcardDeck, Flashcard } from '../types';

interface FlashcardsViewProps {
  decks: FlashcardDeck[];
  setDecks: React.Dispatch<React.SetStateAction<FlashcardDeck[]>>;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  decks,
  setDecks,
}) => {
  const [activeDeck, setActiveDeck] = useState<FlashcardDeck | null>(decks[0] || null);
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);

  // AI Generator Modal state
  const [showGeneratorModal, setShowGeneratorModal] = useState<boolean>(false);
  const [genTopic, setGenTopic] = useState<string>('');
  const [genNotes, setGenNotes] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const currentDeck = activeDeck || decks[0];
  const currentCard: Flashcard | undefined = currentDeck?.cards[cardIndex];

  const handleFlip = () => setIsFlipped(!isFlipped);

  const handleNext = () => {
    setIsFlipped(false);
    if (currentDeck && cardIndex < currentDeck.cards.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      setCardIndex(0);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (cardIndex > 0) {
      setCardIndex(cardIndex - 1);
    }
  };

  const handleMarkMastered = (mastered: boolean) => {
    if (!currentDeck || !currentCard) return;

    const updatedCards = currentDeck.cards.map((c) =>
      c.id === currentCard.id ? { ...c, mastered } : c
    );

    const updatedDeck = { ...currentDeck, cards: updatedCards };
    setDecks((prev) => prev.map((d) => (d.id === updatedDeck.id ? updatedDeck : d)));
    setActiveDeck(updatedDeck);

    // Auto advance
    handleNext();
  };

  const handleGenerateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genTopic.trim()) return;

    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: genTopic,
          contentText: genNotes,
          cardCount: 5,
        }),
      });

      const data = await res.json();
      if (data.cards && Array.isArray(data.cards)) {
        const newCards: Flashcard[] = data.cards.map((c: any, i: number) => ({
          id: `gen_${Date.now()}_${i}`,
          front: c.front,
          back: c.back,
          category: c.category || genTopic,
          difficulty: c.difficulty || 'Medium',
          mastered: false,
        }));

        const newDeck: FlashcardDeck = {
          id: `deck_${Date.now()}`,
          title: `AI Deck: ${genTopic}`,
          description: `Custom AI generated deck on ${genTopic}`,
          category: genTopic,
          cardCount: newCards.length,
          cards: newCards,
        };

        setDecks((prev) => [newDeck, ...prev]);
        setActiveDeck(newDeck);
        setCardIndex(0);
        setIsFlipped(false);
        setShowGeneratorModal(false);
        setGenTopic('');
        setGenNotes('');
      }
    } catch (err) {
      console.error('Failed to generate flashcards', err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900">Smart Flashcard Engine</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">Spaced Repetition System (SRS) for optimal memory retention.</p>
        </div>

        <button
          onClick={() => setShowGeneratorModal(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-2 shadow-xs transition-all self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>Generate Deck with AI</span>
        </button>
      </div>

      {/* Deck Selector Tabs */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 custom-scrollbar">
        {decks.map((deck) => {
          const isSelected = currentDeck?.id === deck.id;
          const masteredCount = deck.cards.filter((c) => c.mastered).length;
          return (
            <button
              key={deck.id}
              onClick={() => {
                setActiveDeck(deck);
                setCardIndex(0);
                setIsFlipped(false);
              }}
              className={`px-4 py-3 rounded-2xl text-left transition-all border shrink-0 min-w-[200px] ${
                isSelected
                  ? 'bg-indigo-50/80 border-indigo-200 text-slate-900 shadow-xs font-semibold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-wider">
                  {deck.category}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold">
                  {masteredCount}/{deck.cards.length} Mastered
                </span>
              </div>
              <h4 className="font-bold text-sm text-slate-900 mt-1 truncate">{deck.title}</h4>
            </button>
          );
        })}
      </div>

      {/* Interactive 3D Card Stage */}
      {currentDeck && currentCard ? (
        <div className="flex flex-col items-center justify-center space-y-6 py-6">
          {/* Card Progress bar */}
          <div className="w-full max-w-2xl flex items-center justify-between text-xs text-slate-600 font-semibold px-2">
            <span>Card {cardIndex + 1} of {currentDeck.cards.length}</span>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                currentCard.difficulty === 'Hard' ? 'bg-red-50 text-red-600 border border-red-200' :
                currentCard.difficulty === 'Easy' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                {currentCard.difficulty || 'Medium'}
              </span>
              {currentCard.mastered && (
                <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Mastered
                </span>
              )}
            </div>
          </div>

          {/* Flip Container */}
          <div
            onClick={handleFlip}
            className="w-full max-w-2xl h-80 relative cursor-pointer perspective-1000 group"
          >
            <div
              className={`w-full h-full duration-500 rounded-3xl p-8 border shadow-lg flex flex-col justify-between transition-transform transform-gpu ${
                isFlipped ? 'rotate-y-180 bg-slate-50 border-indigo-200' : 'bg-white border-slate-200'
              }`}
            >
              {/* Front of Card */}
              {!isFlipped ? (
                <div className="flex flex-col justify-between h-full select-none">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest flex items-center gap-1.5">
                      <BrainCircuit className="w-4 h-4" /> Prompt / Concept
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">Click card to reveal answer</span>
                  </div>

                  <div className="my-auto text-center px-4">
                    <h3 className="text-xl md:text-2xl font-bold text-slate-900 leading-relaxed">
                      {currentCard.front}
                    </h3>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
                    <RotateCw className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Flip Card</span>
                  </div>
                </div>
              ) : (
                /* Back of Card */
                <div className="flex flex-col justify-between h-full select-none">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-600 uppercase tracking-widest flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" /> Solution / Explanation
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">Click card to flip back</span>
                  </div>

                  <div className="my-auto text-center px-4">
                    <p className="text-base md:text-lg font-semibold text-slate-800 leading-relaxed">
                      {currentCard.back}
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
                    <RotateCw className="w-3.5 h-3.5 text-purple-600" />
                    <span>Flip Back</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons Row */}
          <div className="w-full max-w-2xl flex items-center justify-between gap-4 pt-2">
            <button
              onClick={handlePrev}
              disabled={cardIndex === 0}
              className="p-3 rounded-2xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 disabled:opacity-40 disabled:hover:text-slate-600 transition-colors shadow-xs"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={() => handleMarkMastered(false)}
                className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-amber-800 font-semibold text-xs border border-slate-200 flex items-center gap-1.5 transition-all"
              >
                <X className="w-4 h-4 text-amber-600" />
                <span>Review Again</span>
              </button>

              <button
                onClick={() => handleMarkMastered(true)}
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Got It Right</span>
              </button>
            </div>

            <button
              onClick={handleNext}
              className="p-3 rounded-2xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors shadow-xs"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center text-slate-500">
          <Layers className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <p>No cards available in this deck. Generate a deck using AI!</p>
        </div>
      )}

      {/* AI Flashcard Generator Modal */}
      {showGeneratorModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <span>AI Flashcard Creator</span>
              </div>
              <button
                onClick={() => setShowGeneratorModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateAI} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Topic or Concept
                </label>
                <input
                  type="text"
                  placeholder="e.g. Quantum Computing Basics, Neural Loss Functions"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reference Notes / Excerpt (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Paste lesson text or notes to generate cards directly from context..."
                  value={genNotes}
                  onChange={(e) => setGenNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowGeneratorModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-xs"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating Cards...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Generate 5 Flashcards</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
