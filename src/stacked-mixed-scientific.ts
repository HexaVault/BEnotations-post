/* eslint linebreak-style: ["error", "unix"]*/
import type Decimal from "break_eternity.js";
import { Notation } from "./notation";
import { layerMagFormatting, formatNumber } from "./utils";
// Import { formatMantissaWithExponent, formatMantissaBaseTen } from "./utils";

function formatStandard(exp: number, places: number): string {
  if (exp <= 3) return String(exp);
  const STANDARD_ABBREVIATIONS = ["K", "M", "B", "T", "Qa", "Qt", "Sx", "Sp", "Oc", "No"];

  const cutMant = (10 ** (exp % 3)).toFixed(places + 1);
  let numMant = Number(cutMant) * 10 ** (cutMant.length - 2);
  numMant = Math.round(numMant);
  numMant /= 10 ** (cutMant.length - 2);
  const str = numMant.toFixed(places);

  if (exp < 33) {
    return `${str} ${STANDARD_ABBREVIATIONS[Math.floor(exp / 3) - 1]}`;
  }

  return formatNumber(exp, places + 1, false);
}
export class StackedMixedScientificNotation extends Notation {
  public get name(): string {
    return "Stacked Mixed Scientific";
  }

  public get isSlog(): boolean {
    return false;
  }

  public formatLDecimal(value: Decimal, places: number): string {
    if (value.isNan()) return "NaN";
    if (!value.isFinite()) return `${value.sign === -1 ? "-" : ""}Infinity`;
    // Copied directly from stacked-scientific.ts
    if (value.mag >= 33) {
      if (value.layer <= 4) {
        let str = "";
        str += "e".repeat(value.layer - 1);
        // eslint-disable-next-line max-len
        return `${str}${formatNumber(10 ** (value.mag % 1), places + 1, false)}e${formatNumber(Math.floor(value.mag), 99, true)}`;
      }
      return layerMagFormatting(value, places + 1, "]", "[e^");
    }
    // If the layer is less than 4, we can just use the bit of code above, add an edgecase for e9Fx -> 9F(x+1).
    if (value.layer <= 4) {
      let str = "";
      str += "e".repeat(value.layer - 1);
      if (value.mag >= 1e9) {
        return `${str}e${formatStandard(Math.log10(value.mag), places)}`;
      }
      return `${str}${formatStandard(value.mag, places)}`;
    }
    // We need to determine the value of x for e^x. We take layer - 1, and then +1 if we then log the mag (mag > 1e9)
    let num = value.layer - 1;
    let str = "";
    if (value.mag >= 1e9) {
      num += 1;
      str = `${formatStandard(Math.log10(value.mag), places)}`;
    } else {
      str = `${formatStandard(value.mag, places)}`;
    }
    let numStr = "";
    // If the x in e^x is greater than 1000, it too should be formatted.
    if (num > 1000) {
      const logNum = Math.log10(num);
      numStr = formatStandard(logNum, 1 + places - logNum % 3);
    } else {
      numStr = `${num}`;
    }
    return `[e^${numStr}]e${str}`;
  }
}

// Public formatDecimal(value: Decimal, places: number, placesExponent: number): string {
//   return formatMantissaWithExponent(formatMantissaBaseTen, this.formatExponent.bind(this),
//     10, 1, (x, _) => formatMantissaBaseTen(x, 0)
//   )(value, places, placesExponent);
// }
//
