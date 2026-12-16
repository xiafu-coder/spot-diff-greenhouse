// Every tuning number and colour in one place. The playfield is a fixed 960x540 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 960, height: 540 };
export const STEP = 1/60;
export const MAX_TIME = 100; // 100 seconds per level

export const DIFF_TYPES = ['color_swap', 'size_change', 'missing_object', 'extra_object', 'moved_object', 'count_change'];

export const COLORS = ['#228B22', '#32CD32', '#00FF00', '#ADFF2F', '#7CFC00', '#98FB98', '#90EE90', '#00FA9A'];

export const PALETTE = {
  backdrop: '#2d3748',
  sky: '#87CEEB',
  panel: '#f7fafc',
  text: '#2d3748',
  muted: '#718096',
  accent: '#48bb78',
  ground: '#deb887'
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const BEST_KEY = 'greenhouse-sabotage.best';