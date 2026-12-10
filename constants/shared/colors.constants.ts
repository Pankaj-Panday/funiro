// Display names for the product finish colours stored as hex in the product data.
export const colorNames: Record<string, string> = {
  "#b08a5a": "Oak",
  "#5b3d29": "Walnut",
  "#e6dccb": "Linen",
  "#3b3a38": "Charcoal",
  "#9aa68a": "Sage",
  "#b8654a": "Terracotta",
};

export const colorName = (hex: string) => colorNames[hex.toLowerCase()] ?? hex;
