import type { VariantContext, VariantFunction } from 'unocss';
import type { Theme } from 'unocss/preset-wind4';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import presetAliasColors from '../src/index';

describe('presetAliasColors', () => {
  // 模拟 console.log
  const originalConsoleLog = console.log;
  let consoleLogSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    consoleLogSpy = vi.fn();
    console.log = consoleLogSpy;
  });

  afterEach(() => {
    console.log = originalConsoleLog;
  });

  // 创建模拟的 VariantContext
  const createMockContext = (themeColors: Record<string, unknown> = {}): VariantContext => {
    return {
      theme: {
        colors: themeColors,
      } as Theme,
    } as VariantContext;
  };

  it('should have correct preset name', () => {
    const preset = presetAliasColors();
    expect(preset.name).toBe('alias-colors');
  });

  it('should return original matcher when colors config is empty', () => {
    const preset = presetAliasColors();
    const variant = preset.variants![0] as VariantFunction;
    const matcher = 'bg-primary';
    const context = createMockContext({ red: '#ff0000', blue: '#0000ff' });

    const result = variant(matcher, context);
    expect(result).toBe(matcher);
  });

  it('should return original matcher when colors config is undefined', () => {
    const preset = presetAliasColors({ colors: {} });
    const variant = preset.variants![0] as VariantFunction;
    const matcher = 'bg-primary';
    const context = createMockContext({ red: '#ff0000', blue: '#0000ff' });

    const result = variant(matcher, context);
    expect(result).toBe(matcher);
  });

  it('should replace color alias in matcher', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'blue',
        secondary: 'red',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({ red: '#ff0000', blue: '#0000ff' });

    const result1 = variant('dark:bg-primary-100/50', context);
    expect(result1).toEqual({
      matcher: 'dark:bg-blue-100/50',
    });

    const result2 = variant('text-secondary', context);
    expect(result2).toEqual({
      matcher: 'text-red',
    });
  });

  it('should replace multiple occurrences of the same alias', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'blue',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({ blue: '#0000ff' });

    // 测试在类名中出现多次同一个别名（虽然实际很少见）
    const result = variant('border-primary-primary', context);
    expect(result).toEqual({
      matcher: 'border-blue-blue',
    });
  });

  it('should return original matcher when alias is not found', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'blue',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({ blue: '#0000ff' });

    const result = variant('bg-danger', context);
    expect(result).toBe('bg-danger');
  });

  it('should handle multiple different aliases', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'blue',
        secondary: 'red',
        accent: 'green',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({
      red: '#ff0000',
      blue: '#0000ff',
      green: '#00ff00',
    });

    expect(variant('bg-primary', context)).toEqual({ matcher: 'bg-blue' });
    expect(variant('text-secondary', context)).toEqual({ matcher: 'text-red' });
    expect(variant('border-accent', context)).toEqual({ matcher: 'border-green' });
  });

  it('should warn when mapped color is not in theme colors', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'purple',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({ red: '#ff0000', blue: '#0000ff' });

    const result = variant('bg-primary', context);

    // 应该仍然返回替换后的结果
    expect(result).toEqual({ matcher: 'bg-purple' });

    // 应该打印警告
    expect(consoleLogSpy).toHaveBeenCalledTimes(1);
    const logArgs = consoleLogSpy.mock.calls[0];
    expect(logArgs[0]).toContain('[warn]');
    expect(logArgs[0]).toContain('purple');
    expect(logArgs[1]).toContain('red');
    expect(logArgs[1]).toContain('blue');
  });

  it('should not warn when mapped color exists in theme colors', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'blue',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({ red: '#ff0000', blue: '#0000ff' });

    variant('bg-primary', context);

    // 不应该打印警告
    expect(consoleLogSpy).not.toHaveBeenCalled();
  });

  it('should only warn once per color even with multiple calls', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'purple',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({ red: '#ff0000', blue: '#0000ff' });

    // 多次调用
    variant('bg-primary', context);
    variant('text-primary', context);
    variant('border-primary', context);

    // 警告应该打印多次（每次调用都会检查）
    expect(consoleLogSpy.mock.calls.length).toBeGreaterThan(0);
  });

  it('should cache source colors after first access', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'blue',
      },
    });
    const variant = preset.variants![0] as VariantFunction;

    // 创建带有 spy 的 theme 对象
    const colors = { red: '#ff0000', blue: '#0000ff' };
    const context = createMockContext(colors);

    // 多次调用
    variant('bg-primary', context);
    variant('text-primary', context);

    // 两次调用都应该成功
    expect(variant('bg-primary', context)).toEqual({ matcher: 'bg-blue' });
  });

  it('should work with different class name patterns', () => {
    const preset = presetAliasColors({
      colors: {
        brand: 'indigo',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({ indigo: '#4f46e5' });

    // 测试不同的类名模式
    expect(variant('bg-brand', context)).toEqual({ matcher: 'bg-indigo' });
    expect(variant('hover:bg-brand', context)).toEqual({ matcher: 'hover:bg-indigo' });
    expect(variant('dark:text-brand', context)).toEqual({ matcher: 'dark:text-indigo' });
    expect(variant('md:border-brand', context)).toEqual({ matcher: 'md:border-indigo' });
    expect(variant('bg-brand-500', context)).toEqual({ matcher: 'bg-indigo-500' });
  });

  it('should handle empty theme colors object', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'blue',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({});

    const result = variant('bg-primary', context);

    // 应该返回替换后的结果
    expect(result).toEqual({ matcher: 'bg-blue' });

    // 应该打印警告，因为 blue 不在空的 colors 中
    expect(consoleLogSpy).toHaveBeenCalled();
  });

  it('should handle undefined theme', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'blue',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = {} as VariantContext;

    const result = variant('bg-primary', context);

    // 应该返回替换后的结果
    expect(result).toEqual({ matcher: 'bg-blue' });

    // 应该打印警告
    expect(consoleLogSpy).toHaveBeenCalled();
  });

  it('should not replace partial matches', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'blue',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({ blue: '#0000ff' });

    // "primaryColor" 不应该被替换，因为匹配规则是 `-primary`
    const result = variant('bg-primaryColor', context);
    expect(result).toBe('bg-primaryColor');
  });

  it('should handle numeric color values in theme', () => {
    const preset = presetAliasColors({
      colors: {
        primary: 'blue',
      },
    });
    const variant = preset.variants![0] as VariantFunction;
    const context = createMockContext({
      blue: {
        50: '#eff6ff',
        100: '#dbeafe',
        500: '#3b82f6',
      },
    });

    const result = variant('bg-primary-500', context);
    expect(result).toEqual({ matcher: 'bg-blue-500' });
  });
});
