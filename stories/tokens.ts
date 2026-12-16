import tokens from '../tokens/tokens.json';

type Leaf = {
  $value: unknown;
  $description?: string;
  $extensions?: Record<string, string>;
};

export type TokenRow = {
  /** CSS variable name, such as --ts-text-primary. */
  name: string;
  /** Path inside the group, such as primary/bg. */
  label: string;
  token: Leaf;
};

const isLeaf = (node: unknown): node is Leaf =>
  typeof node === 'object' && node !== null && '$value' in node;

/** Lists every token in one top-level group of tokens.json. */
export const listTokens = (
  group: Exclude<keyof typeof tokens, '$schema'>,
): TokenRow[] => {
  const walk = (node: object, path: string[]): TokenRow[] =>
    Object.entries(node)
      .filter(([key]) => !key.startsWith('$'))
      .flatMap(([key, child]) => {
        const next = [...path, key];
        return isLeaf(child)
          ? [
              {
                // Palette variables leave out the group: --ts-neutral-800.
                name: `--ts-${(group === 'color' ? next.slice(1) : next).join('-')}`,
                label: next.slice(1).join('/'),
                token: child,
              },
            ]
          : walk(child as object, next);
      });
  return walk(tokens[group], [group]);
};

/** Turns "{color.neutral.900}" into "neutral 900". */
export const referenceLabel = (reference: string) =>
  reference.replace(/^\{color\.|\}$/g, '').replace('.', ' ');

export const hexOf = (token: Leaf) => (token.$value as { hex: string }).hex;

export const dimensionLabel = (token: Leaf) => {
  const { value, unit } = token.$value as { value: number; unit: string };
  return `${value}${unit}`;
};
