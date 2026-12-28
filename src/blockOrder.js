// Each generated loop renders one block type. Preserve other loops' preset slots.
export function moveBlock(blocks, from, to) {
  const type = blocks[from]?.type;
  if (!type || blocks[to]?.type !== type || from === to) return false;
  const slots = blocks.flatMap((b, i) => (b.type === type ? [i] : []));
  const group = slots.map((i) => blocks[i]);
  group.splice(slots.indexOf(to), 0, group.splice(slots.indexOf(from), 1)[0]);
  slots.forEach((slot, i) => (blocks[slot] = group[i]));
  return true;
}
