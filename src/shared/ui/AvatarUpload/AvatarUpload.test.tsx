import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { AvatarUpload } from './AvatarUpload';

const createFile = (name: string, size: number, type = 'image/png') => {
  return new File(['a'.repeat(size)], name, { type });
};

describe('AvatarUpload', () => {
  let clickSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    clickSpy = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => {
    clickSpy.mockRestore();
    vi.restoreAllMocks();
  });

  it('вызывает onChange с data URL при выборе подходящего файла', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <AvatarUpload value={null} onChange={onChange} />
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input).toBeInTheDocument();

    const file = createFile('avatar.png', 100 * 1024);

    await userEvent.upload(input, file);

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    const dataUrl = onChange.mock.calls[0][0];
    expect(dataUrl).toMatch(/^data:image\/png;base64,/);
  });

  it('показывает ошибку и не вызывает onChange, если файл больше 1 МБ', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <AvatarUpload value={null} onChange={onChange} />
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const bigFile = createFile('big.png', 2 * 1024 * 1024); // 2 МБ

    await userEvent.upload(input, bigFile);

    expect(
      await screen.findByText('Файл слишком большой, максимум 1 МБ')
    ).toBeInTheDocument();

    await new Promise((r) => setTimeout(r, 100));
    expect(onChange).not.toHaveBeenCalled();
  });
});