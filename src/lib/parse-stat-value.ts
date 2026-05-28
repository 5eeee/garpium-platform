export type ParsedStatValue = {
  prefix: string;
  number: number | null;
  suffix: string;
  display: string;
};

export function parseStatValue(value: string): ParsedStatValue {
  const trimmed = value.trim();
  const match = trimmed.match(/^(\D*?)(\d+(?:[.,]\d+)?)(.*)$/);

  if (!match) {
    return {
      prefix: "",
      number: null,
      suffix: "",
      display: trimmed,
    };
  }

  const [, prefix, numberPart, suffix] = match;

  return {
    prefix,
    number: Number(numberPart.replace(",", ".")),
    suffix,
    display: trimmed,
  };
}
