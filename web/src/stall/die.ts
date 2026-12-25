/** Một xí ngầu sáu mặt: mặt nào ra cũng như nhau. */
export const rollDie = (random = Math.random) => 1 + Math.floor(random() * 6)
