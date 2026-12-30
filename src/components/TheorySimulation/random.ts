// Numbers from 0 to 1 that repeat with the seed, so every replay looks the same
export const seeded = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
};

// Normal distribution with mean 0 and deviation 1
export const gauss = (random: () => number = Math.random) =>
  Math.sqrt(-2 * Math.log(random() + 1e-12)) * Math.cos(2 * Math.PI * random());
