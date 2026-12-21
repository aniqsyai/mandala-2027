import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../src/App';
import { bm } from '../src/i18n/bm';
import { en } from '../src/i18n/en';
import { LOCALE_STORAGE_KEY } from '../src/i18n/I18nContext';
import { PILLAR_CATEGORIES } from '../src/shared/catalog';
import {
  applyStarterPreset,
  buildAnonymousPayload,
  createEmptyChart,
  setPillarCategory,
} from '../src/shared/chartState';

describe('bilingual EN / casual Malaysian BM support', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
    document.documentElement.lang = 'en';
  });

  it('has complete category, preset, and theme key parity between EN and BM', () => {
    for (const cat of PILLAR_CATEGORIES) {
      expect(en.categories[cat.id]).toBeTruthy();
      expect(bm.categories[cat.id]).toBeTruthy();
      for (const preset of cat.presets) {
        expect(en.presets[preset.id]).toBeTruthy();
        expect(bm.presets[preset.id]).toBeTruthy();
      }
    }
    expect(Object.keys(bm.themes).sort()).toEqual(Object.keys(en.themes).sort());
  });

  it('defaults to English and toggles cleanly to casual Malaysian BM with persistence', () => {
    render(<App />);

    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Start my 2027 chart →' }).length).toBeGreaterThanOrEqual(1);
    expect(document.documentElement.lang).toBe('en');

    fireEvent.click(screen.getByRole('button', { name: 'BM' }));

    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('bm');
    expect(document.documentElement.lang).toBe('ms');
    expect(screen.getByRole('button', { name: 'Utama' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bina Carta' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trend 2027' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Jom mula carta 2027 →' }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Auto-simpan dalam browser anda/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en');
    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();
  });

  it('counts BM starter preset chips in anonymous 2027 Trends payloads', () => {
    let chart = createEmptyChart('notebook');
    chart = setPillarCategory(chart, 0, 'sleep', true);
    chart = applyStarterPreset(chart, 0, 'sleep_no_phone_bed', bm.presets.sleep_no_phone_bed);

    expect(chart.pillars[0].habits[0].text).toBe('Tak main phone atas katil');
    expect(chart.pillars[0].habits[0].presetId).toBe('sleep_no_phone_bed');

    const payload = buildAnonymousPayload(chart, bm.presets);
    expect(payload).not.toBeNull();
    expect(payload?.pillars).toContain('sleep');
    expect(payload?.presets).toContain('sleep_no_phone_bed');
  });
});
