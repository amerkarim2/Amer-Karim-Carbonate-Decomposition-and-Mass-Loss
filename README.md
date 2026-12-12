# Amer Karim · Carbonate Decomposition and Mass Loss

The carbon dioxide a carbonate loses when it is heated, the moles that means, the mass of carbonate it came from and the purity of the sample. In Arabic.

**Live:** https://amerkarim2.github.io/Amer-Karim-Carbonate-Decomposition-and-Mass-Loss/

## What it does

1. **The heating.** Mass before and after, with the molar masses of the carbonate and the oxide: `MCO₃ → MO + CO₂`. Ten grams of calcium carbonate that end at 5.6 g lost 4.4 g of carbon dioxide, which is 0.1 mol, so the sample held 10 g of carbonate and the purity is 100%.
2. **What a pure sample should lose.** The theoretical mass loss from a known mass of pure carbonate, with the oxide left behind and the percentage the loss represents.
3. **Purity from the loss.** A sample whose impurity does not decompose: the mass of carbonate the loss points to, the impurity left, and the purity as a percentage. A 10 g sample that lost 2.2 g held 5 g of carbonate, so it is 50% pure.

Refused in Arabic: a mass that went up after heating, a mass that did not change at all, a zero mass or molar mass, a loss bigger than the carbonate could possibly give, and a purity that would come out above 100%.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Carbonate.fromHeating(10, 5.6, 100, 56).molesGas     // 0.1
Carbonate.fromHeating(10, 7.8, 100, 56).purity       // 50
Carbonate.expectedLoss(10, 100, 56).loss             // 4.4
Carbonate.purityFromLoss(10, 2.2, 100).purity        // 50
```

## Tests

```bash
npm test
```

The 12 tests cover the pure calcium carbonate case with all five outputs, a half-pure sample, the oxide left behind, the theoretical loss and its percentage, the measured and theoretical losses agreeing, magnesium carbonate with its different molar mass, purity from the loss with the impurity left, a sample that lost nothing refused, every heating refusal with its Arabic message, a loss too big for the sample, the library in a bare `vm` context, no duplicate id, and the page loading that same library without dividing by 44 itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
