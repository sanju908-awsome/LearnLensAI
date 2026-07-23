import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Plus, 
  Tag, 
  Sparkles, 
  X, 
  Trash2, 
  BookOpen, 
  Check, 
  Layers
} from 'lucide-react';
import { StudyNote, NavigationTab } from '../types';
import { useAuth } from '../context/AuthContext';
import { saveNoteToFirestore, deleteNoteFromFirestore } from '../lib/firebase';

interface NotesViewProps {
  notes: StudyNote[];
  setNotes: React.Dispatch<React.SetStateAction<StudyNote[]>>;
  setActiveTab: (tab: NavigationTab) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  notes,
  setNotes,
  setActiveTab,
}) => {
  const { user } = useAuth();
  const [selectedNote, setSelectedNote] = useState<StudyNote | null>(notes[0] || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Note Form
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');

  const filteredNotes = notes.filter((n) =>
    n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const activeNote = selectedNote || notes[0];

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const created: StudyNote = {
      id: `note_${Date.now()}`,
      title: newTitle,
      content: newContent,
      tags: newTags.split(',').map((t) => t.trim()).filter(Boolean),
      updatedAt: new Date().toISOString().split('T')[0]
    };

    if (user) {
      saveNoteToFirestore(user.uid, created);
    } else {
      setNotes((prev) => [created, ...prev]);
    }

    setSelectedNote(created);
    setShowCreateModal(false);
    setNewTitle('');
    setNewContent('');
    setNewTags('');
  };

  const handleDeleteNote = (id: string) => {
    if (user) {
      deleteNoteFromFirestore(id);
    } else {
      setNotes((prev) => prev.filter((n) => n.id !== id));
    }
    if (activeNote?.id === id) {
      setSelectedNote(notes.find((n) => n.id !== id) || null);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900">Notes & Knowledge Hub</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">Organize your lesson excerpts, AI tutor insights, and paper summaries.</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-2 shadow-xs transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Study Note</span>
        </button>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left List Column */}
        <div className="md:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600"
            />
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
            {filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              return (
                <div
                  key={note.id}
                  onClick={() => setSelectedNote(note)}
                  className={`p-3.5 rounded-xl cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-200 text-slate-900 shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs truncate max-w-[180px] text-slate-900">{note.title}</h4>
                    <span className="text-[10px] text-slate-400">{note.updatedAt}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{note.content.replace(/[*#_`]/g, '')}</p>
                  
                  <div className="flex flex-wrap gap-1 mt-2">
                    {note.tags.map((t, idx) => (
                      <span key={idx} className="text-[9px] font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Note Detail View */}
        <div className="md:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-xs">
          {activeNote ? (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{activeNote.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-400">Updated: {activeNote.updatedAt}</span>
                      {activeNote.sourceCourse && (
                        <span className="text-xs text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 font-medium">
                          Course: {activeNote.sourceCourse}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveTab('flashcards')}
                      className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Layers className="w-3.5 h-3.5 text-purple-600" />
                      <span>Make Flashcards</span>
                    </button>

                    <button
                      onClick={() => handleDeleteNote(activeNote.id)}
                      className="p-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors border border-slate-200"
                      title="Delete Note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-slate-800 text-xs md:text-sm leading-relaxed whitespace-pre-wrap font-sans min-h-[300px]">
                  {activeNote.content}
                </div>
              </div>

              {/* Tag Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-indigo-600" />
                <span className="text-xs font-semibold text-slate-500">Tags:</span>
                <div className="flex flex-wrap gap-1.5">
                  {activeNote.tags.map((t, idx) => (
                    <span key={idx} className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-medium">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400">
              <FileText className="w-12 h-12 mb-3 text-slate-300" />
              <p className="text-sm font-semibold text-slate-500">Select or create a study note to start reading.</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Note Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-bold text-slate-900 text-base">Create Study Note</h3>
              <button onClick={() => setShowCreateModal(false)} className="p-1 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNote} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Attention Mechanism Key Notes"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="AI, Transformers, Notes"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Content (Markdown supported)</label>
                <textarea
                  rows={6}
                  placeholder="Write your study summary..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
