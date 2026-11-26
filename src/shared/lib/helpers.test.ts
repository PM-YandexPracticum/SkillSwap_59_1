import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { calcAge } from "./helpers";

describe('Тесты на корректность посчёта возраста', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 25));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('день рождения ещё не наступил', () => {
    expect(calcAge('1990-11-26')).toBe('35 лет');
  });

  it('день рождения сегодня', () => {
    expect(calcAge('1990-11-25')).toBe('36 лет');
  });

  it('день рождения прошел', () => {
    expect(calcAge('1990-11-24')).toBe('36 лет');
  });

  it('Корректная приставка ГОДА', () => {
    expect(calcAge('1992-11-24')).toBe('34 года');
  });

  it('Корректная приставка ГОД', () => {
    expect(calcAge('1995-11-24')).toBe('31 год');
  });

  it('Корректная приставка ЛЕТ', () => {
    expect(calcAge('1989-11-24')).toBe('37 лет');
  });
})