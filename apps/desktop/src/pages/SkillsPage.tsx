import { useState } from "react";
import { GridSkill, Skill } from "../components/GridSkill";
import { TokenBalance } from "../components/TokenBalance";
import { Zap, X, Settings2, Play, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function SkillsPage() {
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const handleSelect = (skill: Skill) => {
    setSelectedSkill(skill);
    setIsEditing(false);
  };

  const handleEdit = (skill: Skill) => {
    setSelectedSkill(skill);
    setEditName(skill.name);
    setEditDesc(skill.desc);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (selectedSkill) {
      selectedSkill.name = editName;
      selectedSkill.desc = editDesc;
      setIsEditing(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0A0A0C] text-white">
      {/* Header with glassmorphism */}
      <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 backdrop-blur-md bg-white/5 border-b border-white/10">
        <div>
          <h1 className="text-title-3 font-semibold text-white flex items-center gap-2">
            <Zap size={20} className="text-[#0A84FF]" /> Skill Management
          </h1>
          <p className="text-callout text-[rgba(235,235,245,0.40)]">
            Create, test, and trigger your custom AI prompt shortcuts.
          </p>
        </div>
        
        {/* Token Balance with Tabular Numerals */}
        <div className="flex items-center gap-4 bg-[rgba(120,120,128,0.18)] px-4 py-2 rounded-xl border border-white/5">
          <div>
            <p className="text-caption-2 text-[rgba(235,235,245,0.40)]">Monitored Balance</p>
            <TokenBalance value={847293} />
          </div>
        </div>
      </header>

      {/* Main Grid Content */}
      <div className="flex-1 overflow-y-auto px-6 py-5 flex gap-6">
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-headline font-semibold text-white">Active Grid</h2>
            <div className="flex items-center gap-3 text-caption-1 text-[rgba(235,235,245,0.40)]">
              <span>Navigate: <kbd className="bg-[rgba(120,120,128,0.24)] px-1.5 py-0.5 rounded font-mono text-white">↑↓←→</kbd></span>
              <span>Select: <kbd className="bg-[rgba(120,120,128,0.24)] px-1.5 py-0.5 rounded font-mono text-white">Enter</kbd></span>
              <span>Edit: <kbd className="bg-[rgba(120,120,128,0.24)] px-1.5 py-0.5 rounded font-mono text-white">E</kbd></span>
            </div>
          </div>

          <GridSkill onSelect={handleSelect} onEdit={handleEdit} />
          
          <div className="text-caption-2 text-[rgba(235,235,245,0.30)] flex items-center gap-1">
            Need help? Visit the 
            <a 
              href="https://docs.hijack.id/skills" 
              target="_blank" 
              rel="noreferrer" 
              className="text-[#0A84FF] hover:underline cursor-pointer flex items-center gap-0.5"
            >
              documentation portal <ExternalLink size={10} />
            </a>
          </div>
        </div>

        {/* Floating details / editor panel (HUD style) */}
        <AnimatePresence mode="wait">
          {selectedSkill && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="w-[320px] shrink-0 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-headline font-semibold text-white">
                    {isEditing ? "Edit Skill" : "Skill Details"}
                  </h3>
                  <button 
                    onClick={() => setSelectedSkill(null)} 
                    className="text-[rgba(235,235,245,0.40)] hover:text-white transition-colors cursor-default"
                  >
                    <X size={16} />
                  </button>
                </div>

                {isEditing ? (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-footnote text-[rgba(235,235,245,0.60)]">Skill Name</label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="h-9 w-full rounded-lg bg-[rgba(118,118,128,0.24)] border border-white/10 px-3 text-subheadline text-white focus:outline-none focus:border-[#0A84FF]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-footnote text-[rgba(235,235,245,0.60)]">Description</label>
                      <textarea
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full rounded-lg bg-[rgba(118,118,128,0.24)] border border-white/10 px-3 py-2 text-subheadline text-white focus:outline-none focus:border-[#0A84FF] resize-none"
                        rows={3}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span className={["flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm-apple", selectedSkill.color].join(" ")}>
                        <selectedSkill.icon size={18} />
                      </span>
                      <div>
                        <h4 className="text-subheadline font-semibold text-white">{selectedSkill.name}</h4>
                        <p className="text-caption-2 text-[rgba(235,235,245,0.40)]">Active ID: {selectedSkill.id}</p>
                      </div>
                    </div>

                    <p className="text-callout text-[rgba(235,235,245,0.60)] leading-relaxed bg-[rgba(120,120,128,0.12)] p-3 rounded-xl border border-white/5">
                      {selectedSkill.desc}
                    </p>

                    <div className="flex flex-col gap-2 pt-2 text-footnote text-[rgba(235,235,245,0.40)]">
                      <div className="flex justify-between">
                        <span>Total Uses:</span>
                        <span className="font-mono text-white">{selectedSkill.uses}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shortcut Trigger:</span>
                        <span className="font-mono text-white">Ctrl+Alt+J &rarr; Run</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-2">
                {isEditing ? (
                  <>
                    <button 
                      onClick={() => setIsEditing(false)}
                      className="flex-1 py-2 rounded-xl bg-[rgba(120,120,128,0.24)] text-caption-1 font-semibold text-white hover:bg-[rgba(120,120,128,0.36)] transition-colors cursor-default"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleSave}
                      className="flex-1 py-2 rounded-xl bg-[#0A84FF] text-caption-1 font-semibold text-white hover:bg-[#409CFF] transition-colors cursor-default"
                    >
                      Save Changes
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={() => handleEdit(selectedSkill)}
                      className="flex-1 py-2 rounded-xl bg-[rgba(120,120,128,0.24)] text-caption-1 font-semibold text-white hover:bg-[rgba(120,120,128,0.36)] transition-colors cursor-default flex items-center justify-center gap-1"
                    >
                      <Settings2 size={13} /> Configure
                    </button>
                    <button 
                      onClick={() => alert(`Running skill: ${selectedSkill.name}`)}
                      className="flex-1 py-2 rounded-xl bg-[#0A84FF] text-caption-1 font-semibold text-white hover:bg-[#409CFF] transition-colors cursor-default flex items-center justify-center gap-1"
                    >
                      <Play size={13} /> Run Now
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
