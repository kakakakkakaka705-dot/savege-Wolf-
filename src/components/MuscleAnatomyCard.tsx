import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { TranslationDictionary } from '../data/translations';
import type {
  AnatomySubRegion,
  Language,
  ThemeMode,
  WorkoutDay,
} from '../types/workout';
import { deriveDayAnatomy, getLocalizedText } from '../utils/workoutLogic';

interface MuscleAnatomyCardProps {
  day: WorkoutDay;
  expanded: boolean;
  onToggleExpanded: () => void;
  theme: ThemeMode;
  language: Language;
  t: TranslationDictionary;
}

interface Palette {
  silhouette: string;
  baseMuscle: string;
  secondaryDetail: string;
  stroke: string;
  activeFill: string;
  activeStroke: string;
  activeMutedFill: string;
  restSilhouette: string;
  label: string;
}

function getSvgPalette(theme: ThemeMode): Palette {
  if (theme === 'dark') {
    return {
      silhouette: '#1E1E24',
      baseMuscle: '#303039',
      secondaryDetail: '#24242C',
      stroke: '#111114',
      activeFill: '#DF4E43',
      activeStroke: '#F5968E',
      activeMutedFill: '#7D302B',
      restSilhouette: '#25252D',
      label: '#A8A29E',
    };
  }
  return {
    silhouette: '#EAE4D8',
    baseMuscle: '#D6CFC1',
    secondaryDetail: '#E0D9CC',
    stroke: '#FAF7F2',
    activeFill: '#B32E26',
    activeStroke: '#7F1D17',
    activeMutedFill: '#CFA09B',
    restSilhouette: '#DFD9CB',
    label: '#57534E',
  };
}

function regionFill(
  region: AnatomySubRegion,
  activeSet: Set<AnatomySubRegion>,
  hovered: AnatomySubRegion | null,
  isRest: boolean,
  p: Palette
): { fill: string; stroke: string; strokeWidth: number } {
  if (isRest) {
    return { fill: p.restSilhouette, stroke: p.stroke, strokeWidth: 1.2 };
  }
  const isActive = activeSet.has(region);
  if (!isActive) {
    return { fill: p.baseMuscle, stroke: p.stroke, strokeWidth: 1.2 };
  }
  if (hovered && hovered !== region) {
    return { fill: p.activeMutedFill, stroke: p.stroke, strokeWidth: 1.2 };
  }
  return {
    fill: p.activeFill,
    stroke: hovered === region ? p.activeStroke : p.stroke,
    strokeWidth: hovered === region ? 1.8 : 1.2,
  };
}

function AnteriorFigure({
  activeSet,
  hovered,
  onHover,
  isRest,
  palette,
  t,
}: {
  activeSet: Set<AnatomySubRegion>;
  hovered: AnatomySubRegion | null;
  onHover: (region: AnatomySubRegion | null) => void;
  isRest: boolean;
  palette: Palette;
  t: TranslationDictionary;
}) {
  const f = (r: AnatomySubRegion) =>
    regionFill(r, activeSet, hovered, isRest, palette);

  const bind = (r: AnatomySubRegion) => ({
    onMouseEnter: () => (activeSet.has(r) ? onHover(r) : undefined),
    onMouseLeave: () => onHover(null),
    style: activeSet.has(r) ? { cursor: 'pointer' } : undefined,
  });

  return (
    <svg
      viewBox="0 0 220 420"
      className="h-56 w-auto sm:h-64 select-none transition-colors duration-200"
      role="img"
      aria-label={t.anatomy.frontView}
    >
      {/* Subtle anatomical vertical centerline */}
      <line
        x1="110"
        y1="14"
        x2="110"
        y2="408"
        stroke={palette.secondaryDetail}
        strokeWidth="0.75"
        strokeDasharray="3 4"
      />

      {/* Head & Jaw */}
      <path
        d="M110 18 C98 18 92 27 92 39 C92 49 98 58 105 61 L110 63 L115 61 C122 58 128 49 128 39 C128 27 122 18 110 18 Z"
        fill={palette.baseMuscle}
        stroke={palette.stroke}
        strokeWidth="1.2"
      />
      {/* Neck */}
      <path
        d="M100 58 L97 78 L110 84 L123 78 L120 58 Z"
        fill={palette.secondaryDetail}
        stroke={palette.stroke}
        strokeWidth="1.1"
      />

      {/* TRAPS (Anterior neck-to-shoulder slope) */}
      <g {...bind('traps')}>
        <title>{t.anatomyRegions.traps}</title>
        <path
          d="M98 67 C90 74 79 79 68 83 L76 92 C86 89 95 86 102 82 Z"
          {...f('traps')}
        />
        <path
          d="M122 67 C130 74 141 79 152 83 L144 92 C134 89 125 86 118 82 Z"
          {...f('traps')}
        />
      </g>

      {/* CHEST (Pectoralis Major) */}
      <g {...bind('chest')}>
        <title>{t.anatomyRegions.chest}</title>
        {/* Left Pec */}
        <path
          d="M108.5 88 L82 91 C74 96 72 111 76 121 C82 128 98 129 108.5 123 Z"
          {...f('chest')}
        />
        {/* Right Pec */}
        <path
          d="M111.5 88 L138 91 C146 96 148 111 144 121 C138 128 122 129 111.5 123 Z"
          {...f('chest')}
        />
        {/* Clavicular fiber lines */}
        <path
          d="M106 96 C97 97 86 98 79 102"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.7"
          opacity="0.55"
        />
        <path
          d="M114 96 C123 97 134 98 141 102"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.7"
          opacity="0.55"
        />
      </g>

      {/* SIDE DELTS (Outer shoulder cap) */}
      <g {...bind('sideDelts')}>
        <title>{t.anatomyRegions.sideDelts}</title>
        <path
          d="M66 84 C55 88 49 101 51 117 L59 123 C59 111 62 98 69 91 Z"
          {...f('sideDelts')}
        />
        <path
          d="M154 84 C165 88 171 101 169 117 L161 123 C161 111 158 98 151 91 Z"
          {...f('sideDelts')}
        />
      </g>

      {/* FRONT DELTS (Anterior shoulder cap) */}
      <g {...bind('frontDelts')}>
        <title>{t.anatomyRegions.frontDelts}</title>
        <path
          d="M69 85 L81 91 C77 103 73 114 67 125 L59 122 C59 109 63 95 69 85 Z"
          {...f('frontDelts')}
        />
        <path
          d="M151 85 L139 91 C143 103 147 114 153 125 L161 122 C161 109 157 95 151 85 Z"
          {...f('frontDelts')}
        />
      </g>

      {/* Lats flare peeking behind ribs */}
      <g {...bind('back')}>
        <title>{t.anatomyRegions.back}</title>
        <path
          d="M76 123 L72 135 L77 156 L83 146 L81 127 Z"
          {...f('back')}
        />
        <path
          d="M144 123 L148 135 L143 156 L137 146 L139 127 Z"
          {...f('back')}
        />
      </g>

      {/* Core / Rectus Abdominis & Obliques (Neutral resting torso framing) */}
      <g fill={palette.secondaryDetail} stroke={palette.stroke} strokeWidth="1.1">
        {/* Obliques */}
        <path d="M81 128 L94 128 L93 189 L79 180 L78 156 Z" />
        <path d="M139 128 L126 128 L127 189 L141 180 L142 156 Z" />
        {/* Upper/Mid/Lower Abs */}
        <rect x="96" y="128" width="12.5" height="15" rx="3" />
        <rect x="111.5" y="128" width="12.5" height="15" rx="3" />
        <rect x="96" y="145" width="12.5" height="15" rx="3" />
        <rect x="111.5" y="145" width="12.5" height="15" rx="3" />
        <rect x="97" y="162" width="11.5" height="14" rx="3" />
        <rect x="111.5" y="162" width="11.5" height="14" rx="3" />
        <path d="M97 178 L108.5 178 L108.5 198 L101 195 Z" />
        <path d="M123 178 L111.5 178 L111.5 198 L119 195 Z" />
        {/* Pelvis / Brief */}
        <path d="M79 182 L101 196 L110 214 L119 196 L141 182 L144 202 L110 222 L76 202 Z" />
      </g>

      {/* BICEPS (Anterior upper arms) */}
      <g {...bind('biceps')}>
        <title>{t.anatomyRegions.biceps}</title>
        <path
          d="M54 121 L67 125 C69 142 66 158 58 171 L48 168 C47 151 49 135 54 121 Z"
          {...f('biceps')}
        />
        <path
          d="M166 121 L153 125 C151 142 154 158 162 171 L172 168 C173 151 171 135 166 121 Z"
          {...f('biceps')}
        />
      </g>

      {/* Subtle triceps lateral sliver visible from front */}
      <g {...bind('triceps')}>
        <title>{t.anatomyRegions.triceps}</title>
        <path
          d="M49 121 L54 122 C49 136 47 151 48 167 L43 163 C42 146 44 132 49 121 Z"
          {...f('triceps')}
        />
        <path
          d="M171 121 L166 122 C171 136 173 151 172 167 L177 163 C178 146 176 132 171 121 Z"
          {...f('triceps')}
        />
      </g>

      {/* FOREARMS (Anterior brachioradialis & flexors) */}
      <g {...bind('forearms')}>
        <title>{t.anatomyRegions.forearms}</title>
        <path
          d="M44 167 L58 171 C59 187 53 206 46 226 L36 224 C34 202 36 181 44 167 Z"
          {...f('forearms')}
        />
        <path
          d="M176 167 L162 171 C161 187 167 206 174 226 L184 224 C186 202 184 181 176 167 Z"
          {...f('forearms')}
        />
      </g>

      {/* Hands */}
      <g fill={palette.secondaryDetail} stroke={palette.stroke} strokeWidth="1">
        <path d="M36 226 L46 227 L47 244 C44 252 38 253 33 249 L30 238 Z" />
        <path d="M184 226 L174 227 L173 244 C176 252 182 253 187 249 L190 238 Z" />
      </g>

      {/* LEGS (Anterior Quads: Vastus Lateralis, Rectus Femoris, Vastus Medialis + Calves/Shins) */}
      <g {...bind('legs')}>
        <title>{t.anatomyRegions.legs}</title>
        {/* Left Quad - Outer Sweep (Vastus Lateralis) */}
        <path
          d="M76 202 C65 224 63 256 71 292 L81 290 C78 260 79 231 85 208 Z"
          {...f('legs')}
        />
        {/* Left Quad - Center (Rectus Femoris) */}
        <path
          d="M85 208 L99 216 C97 246 95 271 91 293 L81 291 C79 262 80 234 85 208 Z"
          {...f('legs')}
        />
        {/* Left Quad - Teardrop (Vastus Medialis & Adductor) */}
        <path
          d="M99 216 L108 222 C107 248 104 274 99 294 L91 293 C95 270 97 245 99 216 Z"
          {...f('legs')}
        />

        {/* Right Quad - Outer Sweep */}
        <path
          d="M144 202 C155 224 157 256 149 292 L139 290 C142 260 141 231 135 208 Z"
          {...f('legs')}
        />
        {/* Right Quad - Center */}
        <path
          d="M135 208 L121 216 C123 246 125 271 129 293 L139 291 C141 262 140 234 135 208 Z"
          {...f('legs')}
        />
        {/* Right Quad - Teardrop */}
        <path
          d="M121 216 L112 222 C113 248 116 274 121 294 L129 293 C125 270 123 245 121 216 Z"
          {...f('legs')}
        />

        {/* Left Shin / Calf */}
        <path
          d="M74 307 C67 328 69 354 77 386 L91 386 C98 358 100 331 94 307 Z"
          {...f('legs')}
        />
        {/* Right Shin / Calf */}
        <path
          d="M146 307 C153 328 151 354 143 386 L129 386 C122 358 120 331 126 307 Z"
          {...f('legs')}
        />
      </g>

      {/* Knees & Feet (neutral joints) */}
      <g fill={palette.secondaryDetail} stroke={palette.stroke} strokeWidth="1">
        <ellipse cx="85" cy="299" rx="10" ry="7.5" />
        <ellipse cx="135" cy="299" rx="10" ry="7.5" />
        <path d="M77 387 L91 387 L94 404 C85 408 72 407 68 402 Z" />
        <path d="M143 387 L129 387 L126 404 C135 408 148 407 152 402 Z" />
      </g>
    </svg>
  );
}

function PosteriorFigure({
  activeSet,
  hovered,
  onHover,
  isRest,
  palette,
  t,
}: {
  activeSet: Set<AnatomySubRegion>;
  hovered: AnatomySubRegion | null;
  onHover: (region: AnatomySubRegion | null) => void;
  isRest: boolean;
  palette: Palette;
  t: TranslationDictionary;
}) {
  const f = (r: AnatomySubRegion) =>
    regionFill(r, activeSet, hovered, isRest, palette);

  const bind = (r: AnatomySubRegion) => ({
    onMouseEnter: () => (activeSet.has(r) ? onHover(r) : undefined),
    onMouseLeave: () => onHover(null),
    style: activeSet.has(r) ? { cursor: 'pointer' } : undefined,
  });

  return (
    <svg
      viewBox="0 0 220 420"
      className="h-56 w-auto sm:h-64 select-none transition-colors duration-200"
      role="img"
      aria-label={t.anatomy.backView}
    >
      {/* Subtle spine axis */}
      <line
        x1="110"
        y1="14"
        x2="110"
        y2="408"
        stroke={palette.secondaryDetail}
        strokeWidth="0.75"
        strokeDasharray="3 4"
      />

      {/* Head (back cranium) */}
      <path
        d="M110 18 C98 18 92 27 92 38 C92 48 97 56 102 59 L118 59 C123 56 128 48 128 38 C128 27 122 18 110 18 Z"
        fill={palette.baseMuscle}
        stroke={palette.stroke}
        strokeWidth="1.2"
      />
      {/* Neck back */}
      <path
        d="M101 56 L99 70 L121 70 L119 56 Z"
        fill={palette.secondaryDetail}
        stroke={palette.stroke}
        strokeWidth="1.1"
      />

      {/* TRAPS (Posterior diamond: Upper + Mid + Lower Trapezius) */}
      <g {...bind('traps')}>
        <title>{t.anatomyRegions.traps}</title>
        <path
          d="M109 64 L98 66 C89 74 79 79 68 83 L79 98 L94 114 L109 156 Z"
          {...f('traps')}
        />
        <path
          d="M111 64 L122 66 C131 74 141 79 152 83 L141 98 L126 114 L111 156 Z"
          {...f('traps')}
        />
      </g>

      {/* SIDE DELTS (Outer cap edge) */}
      <g {...bind('sideDelts')}>
        <title>{t.anatomyRegions.sideDelts}</title>
        <path
          d="M66 84 C55 88 49 101 51 117 L58 122 C58 109 61 97 68 90 Z"
          {...f('sideDelts')}
        />
        <path
          d="M154 84 C165 88 171 101 169 117 L162 122 C162 109 159 97 152 90 Z"
          {...f('sideDelts')}
        />
      </g>

      {/* REAR DELTS (Posterior deltoid head) */}
      <g {...bind('rearDelts')}>
        <title>{t.anatomyRegions.rearDelts}</title>
        <path
          d="M68 85 L80 96 C77 109 73 118 65 125 L58 121 C58 107 62 95 68 85 Z"
          {...f('rearDelts')}
        />
        <path
          d="M152 85 L140 96 C143 109 147 118 155 125 L162 121 C162 107 158 95 152 85 Z"
          {...f('rearDelts')}
        />
      </g>

      {/* BACK (Infraspinatus, Teres, Latissimus Dorsi V-taper, Erector Spinae) */}
      <g {...bind('back')}>
        <title>{t.anatomyRegions.back}</title>
        {/* Left Upper Back / Infraspinatus & Teres */}
        <path
          d="M80 98 L94 114 L100 132 L73 125 C74 114 77 105 80 98 Z"
          {...f('back')}
        />
        {/* Right Upper Back */}
        <path
          d="M140 98 L126 114 L120 132 L147 125 C146 114 143 105 140 98 Z"
          {...f('back')}
        />
        {/* Left Lat Wing */}
        <path
          d="M73 126 L101 134 L108.5 158 L100 183 L80 179 C73 160 70 142 73 126 Z"
          {...f('back')}
        />
        {/* Right Lat Wing */}
        <path
          d="M147 126 L119 134 L111.5 158 L120 183 L140 179 C147 160 150 142 147 126 Z"
          {...f('back')}
        />
        {/* Lower Back / Erector Spinae */}
        <path
          d="M108.5 159 L100 184 L108.5 194 Z"
          {...f('back')}
        />
        <path
          d="M111.5 159 L120 184 L111.5 194 Z"
          {...f('back')}
        />
      </g>

      {/* TRICEPS (Posterior horseshoe: Long & Lateral heads) */}
      <g {...bind('triceps')}>
        <title>{t.anatomyRegions.triceps}</title>
        {/* Left Triceps Lateral Head */}
        <path
          d="M50 120 L58 123 C57 141 55 156 50 169 L43 164 C42 147 45 132 50 120 Z"
          {...f('triceps')}
        />
        {/* Left Triceps Long Head */}
        <path
          d="M58 123 L68 125 C70 142 66 158 58 171 L50 169 C55 156 57 140 58 123 Z"
          {...f('triceps')}
        />
        {/* Right Triceps Lateral Head */}
        <path
          d="M170 120 L162 123 C163 141 165 156 170 169 L177 164 C178 147 175 132 170 120 Z"
          {...f('triceps')}
        />
        {/* Right Triceps Long Head */}
        <path
          d="M162 123 L152 125 C150 142 154 158 162 171 L170 169 C165 156 163 140 162 123 Z"
          {...f('triceps')}
        />
      </g>

      {/* FOREARMS (Posterior extensors & brachioradialis) */}
      <g {...bind('forearms')}>
        <title>{t.anatomyRegions.forearms}</title>
        <path
          d="M44 166 L58 171 C59 188 53 207 46 226 L36 224 C34 202 36 181 44 166 Z"
          {...f('forearms')}
        />
        <path
          d="M176 166 L162 171 C161 188 167 207 174 226 L184 224 C186 202 184 181 176 166 Z"
          {...f('forearms')}
        />
      </g>

      {/* Hands */}
      <g fill={palette.secondaryDetail} stroke={palette.stroke} strokeWidth="1">
        <path d="M36 226 L46 227 L47 244 C44 252 38 253 33 249 L30 238 Z" />
        <path d="M184 226 L174 227 L173 244 C176 252 182 253 187 249 L190 238 Z" />
      </g>

      {/* LEGS (Posterior Glutes, Hamstrings, Diamond Calves) */}
      <g {...bind('legs')}>
        <title>{t.anatomyRegions.legs}</title>
        {/* Left Glute */}
        <path
          d="M80 181 L101 185 L108.5 196 L108.5 227 C95 232 79 227 74 214 C72 201 75 189 80 181 Z"
          {...f('legs')}
        />
        {/* Right Glute */}
        <path
          d="M140 181 L119 185 L111.5 196 L111.5 227 C125 232 141 227 146 214 C148 201 145 189 140 181 Z"
          {...f('legs')}
        />

        {/* Left Hamstring Outer (Biceps Femoris) */}
        <path
          d="M74 217 L90 229 C89 254 86 277 83 295 L72 293 C64 265 66 239 74 217 Z"
          {...f('legs')}
        />
        {/* Left Hamstring Inner (Semitendinosus) */}
        <path
          d="M90 229 L107 228 C106 254 102 278 97 295 L83 295 C86 277 89 254 90 229 Z"
          {...f('legs')}
        />

        {/* Right Hamstring Outer */}
        <path
          d="M146 217 L130 229 C131 254 134 277 137 295 L148 293 C156 265 154 239 146 217 Z"
          {...f('legs')}
        />
        {/* Right Hamstring Inner */}
        <path
          d="M130 229 L113 228 C114 254 118 278 123 295 L137 295 C134 277 131 254 130 229 Z"
          {...f('legs')}
        />

        {/* Left Calf (Gastrocnemius twin heads + soleus) */}
        <path
          d="M74 307 L84 313 L84 358 L77 386 C69 356 66 330 74 307 Z"
          {...f('legs')}
        />
        <path
          d="M95 307 L85 313 L85 358 L91 386 C99 356 102 330 95 307 Z"
          {...f('legs')}
        />

        {/* Right Calf */}
        <path
          d="M146 307 L136 313 L136 358 L143 386 C151 356 154 330 146 307 Z"
          {...f('legs')}
        />
        <path
          d="M125 307 L135 313 L135 358 L129 386 C121 356 118 330 125 307 Z"
          {...f('legs')}
        />
      </g>

      {/* Back of knees & Heels */}
      <g fill={palette.secondaryDetail} stroke={palette.stroke} strokeWidth="1">
        <rect x="74" y="296" width="21" height="10" rx="4" />
        <rect x="125" y="296" width="21" height="10" rx="4" />
        <path d="M77 387 L91 387 L92 404 C85 407 78 407 74 404 Z" />
        <path d="M143 387 L129 387 L128 404 C135 407 142 407 146 404 Z" />
      </g>
    </svg>
  );
}

export function MuscleAnatomyCard({
  day,
  expanded,
  onToggleExpanded,
  theme,
  language,
  t,
}: MuscleAnatomyCardProps) {
  const [hoveredRegion, setHoveredRegion] = useState<AnatomySubRegion | null>(
    null
  );

  const summary = deriveDayAnatomy(day);
  const activeSet = new Set<AnatomySubRegion>(summary.activeRegions);
  const palette = getSvgPalette(theme);
  const focusLabel = getLocalizedText(day.focusTitle, language);

  return (
    <section
      aria-label={t.anatomy.title}
      className="rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] dark:border-[#222226] dark:bg-[#111114] transition-colors"
    >
      {/* Collapsible Header Button */}
      <button
        type="button"
        onClick={onToggleExpanded}
        aria-expanded={expanded}
        aria-controls="daily-anatomy-panel"
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start transition-colors hover:bg-[#EFEAE0]/60 dark:hover:bg-[#17171B] rounded-xl cursor-pointer"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2 className="text-sm font-semibold text-[#08080A] dark:text-[#F5F0E6]">
              {t.anatomy.title}
            </h2>
            <span
              aria-hidden="true"
              className="text-xs text-[#57534E] dark:text-[#A8A29E]"
            >
              ·
            </span>
            <span className="truncate text-xs font-medium text-[#B32E26] dark:text-[#E8645A]">
              {day.isRestDay ? t.dayToolbar.restDayBadge : focusLabel}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#A8A29E]">
            {day.isRestDay
              ? t.anatomy.subtitleRest
              : t.anatomy.subtitleActive}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] dark:text-[#A8A29E] whitespace-nowrap shrink-0">
          <span className="hidden sm:inline">
            {expanded ? t.anatomy.collapse : t.anatomy.expand}
          </span>
          {expanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {expanded && (
        <div
          id="daily-anatomy-panel"
          className="border-t border-[#E2DCD0] dark:border-[#222226] px-5 py-5"
        >
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Anterior & Posterior SVG Plates */}
            <div className="lg:col-span-7 flex items-center justify-center gap-6 sm:gap-12">
              <div className="flex flex-col items-center">
                <AnteriorFigure
                  activeSet={activeSet}
                  hovered={hoveredRegion}
                  onHover={setHoveredRegion}
                  isRest={day.isRestDay}
                  palette={palette}
                  t={t}
                />
                <span className="mt-2 text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
                  {t.anatomy.frontView}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="h-48 w-px bg-[#E2DCD0] dark:bg-[#222226]"
              />

              <div className="flex flex-col items-center">
                <PosteriorFigure
                  activeSet={activeSet}
                  hovered={hoveredRegion}
                  onHover={setHoveredRegion}
                  isRest={day.isRestDay}
                  palette={palette}
                  t={t}
                />
                <span className="mt-2 text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
                  {t.anatomy.backView}
                </span>
              </div>
            </div>

            {/* Target Breakdown & Legend */}
            <div className="lg:col-span-5 lg:border-s lg:border-[#E2DCD0] lg:dark:border-[#222226] lg:ps-6">
              {day.isRestDay ? (
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#08080A] dark:text-[#F5F0E6]">
                    {t.anatomy.recoveryHeading}
                  </p>
                  <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                    {t.anatomy.recoveryBody}
                  </p>
                </div>
              ) : summary.activeRegions.length === 0 ? (
                <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
                  {t.anatomy.noExercisesAssigned}
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
                      {t.anatomy.targetBreakdown}
                    </h3>
                    <span className="font-numeric text-xs text-[#57534E] dark:text-[#A8A29E]">
                      {summary.activeRegions.length} {t.anatomy.activeMuscles}
                    </span>
                  </div>

                  <ul className="divide-y divide-[#E2DCD0] dark:divide-[#222226]">
                    {summary.activeRegions.map((region) => {
                      const count = summary.countsByRegion[region] ?? 0;
                      const unit =
                        count === 1
                          ? t.anatomy.exerciseUnitSingular
                          : t.anatomy.exerciseUnitPlural;
                      const isHovered = hoveredRegion === region;
                      return (
                        <li key={region}>
                          <button
                            type="button"
                            onMouseEnter={() => setHoveredRegion(region)}
                            onMouseLeave={() => setHoveredRegion(null)}
                            onFocus={() => setHoveredRegion(region)}
                            onBlur={() => setHoveredRegion(null)}
                            className={`flex w-full items-center justify-between py-2.5 text-start text-sm transition-colors cursor-pointer ${
                              isHovered
                                ? 'text-[#B32E26] dark:text-[#F28B82]'
                                : 'text-[#08080A] dark:text-[#F5F0E6]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 font-medium">
                              <span
                                aria-hidden="true"
                                className="h-2.5 w-2.5 rounded-xs shrink-0 bg-[#B32E26] dark:bg-[#D94A40]"
                              />
                              {t.anatomyRegions[region]}
                            </span>
                            <span className="font-numeric text-xs text-[#57534E] dark:text-[#A8A29E] whitespace-nowrap shrink-0">
                              {count} {unit}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Subtle Color Legend */}
                  <div className="flex items-center gap-5 pt-2 text-xs text-[#57534E] dark:text-[#A8A29E]">
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-xs bg-[#B32E26] dark:bg-[#D94A40]"
                      />
                      {t.anatomy.primaryTarget}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-xs bg-[#D6CFC1] dark:bg-[#27272E]"
                      />
                      {t.anatomy.inactiveTone}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
