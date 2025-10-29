import kleur from 'kleur';
import { definePreset, type VariantContext } from 'unocss';
import type { Theme } from 'unocss/preset-wind4';

interface AliasOptions {
  colors: Record<string, string>;
}

const presetAliasColors = definePreset<AliasOptions>(({ colors } = {} as AliasOptions) => {
  const colorKeys = colors ? Object.keys(colors) : [];
  const len = colorKeys.length;
  let sourceColors: string[] = [];
  return {
    name: 'alias-colors',
    variants: [
      (matcher, { theme }: VariantContext) => {
        if (!sourceColors.length) {
          sourceColors = Object.keys((theme as Theme)?.colors || {});
        }
        if (!len)
          return matcher;
        const k = colorKeys.find(key => {
          const regex = new RegExp(`-${key}(?=[-/:]|$)`);
          return regex.test(matcher);
        });
        if (k) {
          const v = colors[k];
          if (!sourceColors.includes(v)) {
            console.log(kleur.yellow().bgRed().italic(`[warn] Color ${v} is not in the source colors: `), sourceColors.join(', '));
          }
          return {
            matcher: matcher.replaceAll(`-${k}`, `-${colors[k]}`),
          };
        }
        return matcher;
      },
    ],
  };
});

export default presetAliasColors;
