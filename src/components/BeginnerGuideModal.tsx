import React from 'react';
import {
  X,
  BookOpen,
  Waves,
  Layers,
  AlertTriangle,
  Radio,
  CloudRain,
  ShieldCheck,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';

interface BeginnerGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BeginnerGuideModal: React.FC<BeginnerGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="beginner-guide-modal-backdrop"
      className="fixed inset-0 z-50 bg-[#2d3a3a]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in"
    >
      <div
        id="beginner-guide-modal"
        className="bg-white border border-[#dce5e0] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col my-auto"
      >
        {/* Header */}
        <div className="bg-[#f8faf9] border-b border-[#edf2ee] p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#f7efe6] text-[#966844] border border-[#ecd9c7]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#2d3a3a]">
                Beginner Guide: Drainage Sensors & Flood Warning
              </h3>
              <p className="text-xs text-[#5f706b]">
                Understanding how water levels and soil deposition predict neighborhood flash floods
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#5f706b] hover:text-[#2d3a3a] hover:bg-[#edf2ee] transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs text-[#4b5b56]">
          {/* Card 1: What is measured */}
          <div className="bg-[#f4f7f5] border border-[#d8e2dc] rounded-2xl p-4">
            <h4 className="text-sm font-bold text-[#2d3a3a] flex items-center gap-2 mb-2">
              <Waves className="w-4 h-4 text-[#2a7b8e]" />
              1. What do the drainage sensors measure?
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
              <div className="bg-white p-3 rounded-xl border border-[#d8e2dc]">
                <span className="font-bold text-[#2a7b8e] block mb-1">🌊 Water Level (Height in cm)</span>
                <p className="text-[11px] text-[#5f706b] leading-relaxed">
                  Measures the depth of flowing storm runoff inside the culvert or canal. When it nears the top rim, water overflows onto street pavements.
                </p>
              </div>
              <div className="bg-white p-3 rounded-xl border border-[#d8e2dc]">
                <span className="font-bold text-[#966844] block mb-1">🍂 Soil Deposition (Silt in cm)</span>
                <p className="text-[11px] text-[#5f706b] leading-relaxed">
                  Measures the layer of dirt, silt, mud, and gravel settled at the bottom of the drain. Soil stays settled even when dry!
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: The Silt Factor */}
          <div className="bg-[#fcf9f5] border border-[#ecd9c7] rounded-2xl p-4">
            <h4 className="text-sm font-bold text-[#966844] flex items-center gap-2 mb-2">
              <Layers className="w-4 h-4 text-[#966844]" />
              2. The "Silt Factor": Why do clean drains handle rain, but silted drains flood?
            </h4>
            <p className="text-[#2d3a3a] leading-relaxed mb-2">
              Imagine a 200cm deep storm drain. If 60cm of mud and soil has accumulated at the bottom:
            </p>
            <div className="bg-white p-3 rounded-xl border border-[#ecd9c7] text-[11px] space-y-1.5 font-mono">
              <div className="text-[#5f706b] flex justify-between">
                <span>Total Drain Depth:</span>
                <span className="text-[#2d3a3a] font-bold">200 cm</span>
              </div>
              <div className="text-[#966844] flex justify-between">
                <span>- Bottom Silt Deposition:</span>
                <span className="font-bold">60 cm (30% lost!)</span>
              </div>
              <div className="text-[#2a7b8e] flex justify-between border-t border-[#edf2ee] pt-1 font-bold">
                <span>= Actual Water Capacity Left:</span>
                <span className="font-bold">Only 140 cm</span>
              </div>
            </div>
            <p className="text-[11px] text-[#5f706b] mt-2 leading-relaxed">
              Even moderate rainfall will quickly fill the remaining 140cm and cause immediate road flooding. That’s why our app warns neighbors about <b className="text-[#2d3a3a]">Soil Deposition</b> weeks before heavy monsoons!
            </p>
          </div>

          {/* Card 3: Alert Levels */}
          <div className="bg-[#f4f7f5] border border-[#d8e2dc] rounded-2xl p-4">
            <h4 className="text-sm font-bold text-[#2d3a3a] flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-[#c04b36]" />
              3. Color-Coded Alert Levels Explained
            </h4>
            <div className="space-y-2 text-[11px]">
              <div className="flex items-center gap-2.5 bg-white border border-[#d1e3db] p-2.5 rounded-xl">
                <span className="w-3 h-3 rounded-full bg-[#3b7e5c] shrink-0" />
                <div>
                  <span className="font-bold text-[#3b7e5c]">NORMAL:</span> Water + Soil below 60% capacity. Normal free flow.
                </div>
              </div>
              <div className="flex items-center gap-2.5 bg-white border border-[#ecd9c7] p-2.5 rounded-xl">
                <span className="w-3 h-3 rounded-full bg-[#c28438] shrink-0" />
                <div>
                  <span className="font-bold text-[#c28438]">SILT WARNING:</span> Heavy mud accumulation (&gt;35%). Needs desilting crew.
                </div>
              </div>
              <div className="flex items-center gap-2.5 bg-white border border-[#e8c8b6] p-2.5 rounded-xl">
                <span className="w-3 h-3 rounded-full bg-[#d18e74] shrink-0" />
                <div>
                  <span className="font-bold text-[#d18e74]">ELEVATED / HEAVY RUNOFF:</span> Capacity &gt;75%. High velocity storm surge.
                </div>
              </div>
              <div className="flex items-center gap-2.5 bg-white border border-[#f0c8c0] p-2.5 rounded-xl">
                <span className="w-3 h-3 rounded-full bg-[#c04b36] shrink-0 animate-pulse" />
                <div>
                  <span className="font-bold text-[#c04b36]">FLOOD EMERGENCY (&gt;90%):</span> Overflow imminent. Move vehicles & alert neighbors.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#f8faf9] border-t border-[#edf2ee] p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#3b6e64] hover:bg-[#325d54] text-white font-bold rounded-xl text-xs transition cursor-pointer"
          >
            Got It, Back to Monitoring
          </button>
        </div>
      </div>
    </div>
  );
};
